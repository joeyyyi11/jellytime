import * as THREE from 'three'
import { Building } from '../objects/Building.js'
import { DisplayCase } from '../objects/DisplayCase.js'
import { ShopInterior } from './ShopInterior.js'
import { CameraController } from '../camera/CameraController.js'
import { collections } from '../data/collections.js'
import { DetailPanel } from '../ui/DetailPanel.js'

/**
 * 总场景管理器
 */
export class SceneManager {
  constructor(container) {
    this.container = container
    this.scene = null
    this.camera = null
    this.renderer = null
    this.clock = null
    this.cameraController = null
    this.building = null
    this.interior = null
    this.raycaster = null
    this.mouse = null
    this.detailPanel = null

    this._onClick = this._onClick.bind(this)
    this._onMouseMove = this._onMouseMove.bind(this)
    this._animate = this._animate.bind(this)
  }

  async init() {
    // ---------- 场景 ----------
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0xf5f0e0)
    this.scene.fog = new THREE.Fog(0xf5f0e0, 14, 28)

    // ---------- 相机（店外正视大门） ----------
    this.camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    )
    this.camera.position.set(0, 1.8, 6)
    this.camera.lookAt(0, 2.0, 0)

    // ---------- 渲染器 ----------
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    })
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.15
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.container.appendChild(this.renderer.domElement)

    // ---------- 时钟 ----------
    this.clock = new THREE.Clock()

    // ---------- 光照 ----------
    this._setupLights()

    // ---------- 建筑（店外） ----------
    this.building = new Building()
    this.scene.add(this.building.getObject())

    // ---------- 店内场景 ----------
    this.interior = new ShopInterior()
    this.scene.add(this.interior.getObject())

    // ---------- 展柜 ----------
    collections.forEach((col) => {
      const dc = new DisplayCase(col)
      this.interior.addDisplayCase(dc)
    })

    // ---------- 地面 ----------
    this._addGround()

    // ---------- 环境粒子 ----------
    this._addParticles()

    // ---------- 相机控制器 ----------
    this.cameraController = new CameraController(
      this.camera,
      this.renderer.domElement
    )

    // ---------- 射线检测 ----------
    this.raycaster = new THREE.Raycaster()
    this.mouse = new THREE.Vector2()

    // ---------- UI 面板 ----------
    this.detailPanel = new DetailPanel()

    // ---------- 事件 ----------
    window.addEventListener('click', this._onClick)
    window.addEventListener('mousemove', this._onMouseMove)

    // ---------- 开始渲染 ----------
    this._animate()
  }

  _setupLights() {
    // 环境光
    const ambient = new THREE.AmbientLight(0xfffff0, 0.65)
    this.scene.add(ambient)

    // 半球光（天空色 + 地面色）
    const hemi = new THREE.HemisphereLight(0xfff8e8, 0xd4c8a0, 0.4)
    this.scene.add(hemi)

    // 主日光
    const sunLight = new THREE.DirectionalLight(0xfff5e0, 1.0)
    sunLight.position.set(3, 8, 6)
    sunLight.castShadow = true
    sunLight.shadow.mapSize.set(2048, 2048)
    sunLight.shadow.camera.near = 0.5
    sunLight.shadow.camera.far = 25
    sunLight.shadow.camera.left = -10
    sunLight.shadow.camera.right = 10
    sunLight.shadow.camera.top = 10
    sunLight.shadow.camera.bottom = -10
    sunLight.shadow.bias = -0.001
    this.scene.add(sunLight)

    // 补光（偏黄绿）
    const fillLight = new THREE.DirectionalLight(0xc8e0b0, 0.3)
    fillLight.position.set(-5, 5, 3)
    this.scene.add(fillLight)
  }

  _addGround() {
    // 人行道/地面（店外 + 店内一体）
    const groundGeo = new THREE.PlaneGeometry(30, 25)
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xe0d8b8,
      roughness: 0.95,
    })
    const ground = new THREE.Mesh(groundGeo, groundMat)
    ground.rotation.x = -Math.PI / 2
    ground.position.set(0, 0, -2)
    ground.receiveShadow = true
    this.scene.add(ground)

    // 门前步道（稍深的色块）
    const pathGeo = new THREE.PlaneGeometry(4, 6)
    const pathMat = new THREE.MeshStandardMaterial({
      color: 0xd0c8a0,
      roughness: 0.9,
    })
    const path = new THREE.Mesh(pathGeo, pathMat)
    path.rotation.x = -Math.PI / 2
    path.position.set(-2.5, 0.005, 3)
    path.receiveShadow = true
    this.scene.add(path)
  }

  _addParticles() {
    const count = 60
    const positions = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14
      positions[i * 3 + 1] = Math.random() * 5 + 0.5
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12 + 2
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const mat = new THREE.PointsMaterial({
      color: 0xfff8d0,
      size: 0.05,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    this.particles = new THREE.Points(geo, mat)
    this.scene.add(this.particles)
  }

  _onClick(event) {
    // 详情面板打开时不响应 3D 点击
    if (!this.detailPanel.isHidden()) return

    this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1
    this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1
    this.raycaster.setFromCamera(this.mouse, this.camera)

    // 店外：检测门
    if (this.cameraController.state === 'exterior') {
      const intersects = this.raycaster.intersectObject(this.building.door)
      if (intersects.length > 0) {
        this._enterShop()
        return
      }
    }

    // 店内：检测展柜
    if (this.cameraController.state === 'interior') {
      const hitboxes = this.interior.getAllHitboxes()
      const intersects = this.raycaster.intersectObjects(hitboxes, false)
      if (intersects.length > 0) {
        const hitData = intersects[0].object.userData.data
        this._openDisplayCase(hitData, intersects[0].object)
      }
    }
  }

  _onMouseMove(event) {
    this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1
    this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1

    if (this.cameraController.state === 'exterior') {
      this.raycaster.setFromCamera(this.mouse, this.camera)
      const intersects = this.raycaster.intersectObject(this.building.door)
      document.body.style.cursor = intersects.length > 0 ? 'pointer' : 'default'
    } else if (this.cameraController.state === 'interior') {
      if (!this.cameraController.isDragging) {
        this.raycaster.setFromCamera(this.mouse, this.camera)
        const hitboxes = this.interior.getAllHitboxes()
        const intersects = this.raycaster.intersectObjects(hitboxes, false)
        document.body.style.cursor = intersects.length > 0 ? 'pointer' : 'grab'
      }
    }
  }

  _enterShop() {
    this.cameraController.enterShop()
    document.body.style.cursor = 'default'
  }

  _openDisplayCase(data, hitObject) {
    const worldPos = new THREE.Vector3()
    hitObject.getWorldPosition(worldPos)

    const worldQuat = new THREE.Quaternion()
    hitObject.getWorldQuaternion(worldQuat)
    const worldEuler = new THREE.Euler().setFromQuaternion(worldQuat)

    this.cameraController.focusOnDisplayCase(worldPos, worldEuler.y)

    setTimeout(() => {
      this.detailPanel.show(data)
    }, 700)

    document.body.style.cursor = 'default'

    this.detailPanel.onClose(() => {
      this.cameraController.returnToInterior()
    })
  }

  _animate() {
    requestAnimationFrame(this._animate)

    const delta = this.clock.getDelta()

    if (this.cameraController) {
      this.cameraController.update(delta)
    }

    // 粒子缓慢漂浮
    if (this.particles) {
      const positions = this.particles.geometry.attributes.position
      const time = this.clock.elapsedTime
      for (let i = 0; i < positions.count; i++) {
        const y = positions.getY(i)
        positions.setY(i, y + Math.sin(time * 0.5 + i) * 0.0015)
      }
      positions.needsUpdate = true
      this.particles.rotation.y += 0.0003
    }

    this.renderer.render(this.scene, this.camera)
  }

  onResize() {
    if (!this.camera || !this.renderer) return
    this.camera.aspect = window.innerWidth / window.innerHeight
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(window.innerWidth, window.innerHeight)
  }
}
