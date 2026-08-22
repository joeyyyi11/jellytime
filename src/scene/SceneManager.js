import * as THREE from 'three'
import { Building } from '../objects/Building.js'
import { DisplayCase } from '../objects/DisplayCase.js'
import { ShopInterior } from './ShopInterior.js'
import { CameraController } from '../camera/CameraController.js'
import { collections } from '../data/collections.js'
import { DetailPanel } from '../ui/DetailPanel.js'

/**
 * 总场景管理器
 * 负责：初始化 Three.js、管理场景对象、处理交互、渲染循环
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
    this.scene.background = new THREE.Color(0xf0ebd8)
    this.scene.fog = new THREE.Fog(0xf0ebd8, 12, 25)

    // ---------- 相机 ----------
    this.camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    )
    this.camera.position.set(0, 2.2, 8)
    this.camera.lookAt(0, 2.2, 0)

    // ---------- 渲染器 ----------
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.1
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.container.appendChild(this.renderer.domElement)

    // ---------- 时钟 ----------
    this.clock = new THREE.Clock()

    // ---------- 光照 ----------
    this._setupLights()

    // ---------- 建筑（店外） ----------
    this.building = new Building()
    this.building.getObject().position.z = 0
    this.scene.add(this.building.getObject())

    // ---------- 店内场景 ----------
    this.interior = new ShopInterior()
    // 店内位置：建筑后方，墙厚约 2，所以店内中心大约在 z = -3.5
    // 让前门开口与店门对齐（店门在 z = 0.1 附近）
    this.interior.getObject().position.y = 0
    this.scene.add(this.interior.getObject())

    // ---------- 展柜 ----------
    collections.forEach((col) => {
      const dc = new DisplayCase(col)
      this.interior.addDisplayCase(dc)
    })

    // ---------- 地面 ----------
    this._addGround()

    // ---------- 环境粒子（梦核氛围） ----------
    this._addParticles()

    // ---------- 相机控制器 ----------
    this.cameraController = new CameraController(
      this.camera,
      this.renderer.domElement
    )

    // ---------- 射线检测（交互） ----------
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
    const ambient = new THREE.AmbientLight(0xfffff0, 0.6)
    this.scene.add(ambient)

    // 主平行光（模拟日光）
    const sunLight = new THREE.DirectionalLight(0xfff5e0, 0.9)
    sunLight.position.set(3, 8, 5)
    sunLight.castShadow = true
    sunLight.shadow.mapSize.set(1024, 1024)
    sunLight.shadow.camera.near = 0.5
    sunLight.shadow.camera.far = 20
    sunLight.shadow.camera.left = -8
    sunLight.shadow.camera.right = 8
    sunLight.shadow.camera.top = 8
    sunLight.shadow.camera.bottom = -8
    this.scene.add(sunLight)

    // 补光（偏绿，呼应主色调）
    const fillLight = new THREE.DirectionalLight(0xc8e0b0, 0.3)
    fillLight.position.set(-4, 4, -2)
    this.scene.add(fillLight)

    // 底部柔和光（营造清透感）
    const bottomLight = new THREE.PointLight(0xe6e0c0, 0.3, 10)
    bottomLight.position.set(0, -2, 0)
    this.scene.add(bottomLight)
  }

  _addGround() {
    // 店外地面
    const groundGeo = new THREE.PlaneGeometry(30, 15)
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xe0d8b8,
      roughness: 0.95,
    })
    const ground = new THREE.Mesh(groundGeo, groundMat)
    ground.rotation.x = -Math.PI / 2
    ground.position.y = 0
    ground.position.z = 4
    ground.receiveShadow = true
    this.scene.add(ground)
  }

  _addParticles() {
    // 漂浮的微尘/光斑，增加梦核感
    const count = 80
    const positions = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12
      positions[i * 3 + 1] = Math.random() * 6 + 0.5
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const mat = new THREE.PointsMaterial({
      color: 0xfff8e0,
      size: 0.04,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    this.particles = new THREE.Points(geo, mat)
    this.scene.add(this.particles)
  }

  _onClick(event) {
    // 计算标准化设备坐标
    this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1
    this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1

    this.raycaster.setFromCamera(this.mouse, this.camera)

    // 店外状态：检测是否点到门
    if (this.cameraController.state === 'exterior') {
      const intersects = this.raycaster.intersectObject(this.building.door)
      if (intersects.length > 0) {
        this._enterShop()
        return
      }
    }

    // 店内状态：检测是否点到展柜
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

    // 店外状态：悬停门时显示指针
    if (this.cameraController.state === 'exterior') {
      this.raycaster.setFromCamera(this.mouse, this.camera)
      const intersects = this.raycaster.intersectObject(this.building.door)
      document.body.style.cursor = intersects.length > 0 ? 'pointer' : 'default'
    }

    // 店内状态：悬停展柜时显示指针
    if (this.cameraController.state === 'interior') {
      this.raycaster.setFromCamera(this.mouse, this.camera)
      const hitboxes = this.interior.getAllHitboxes()
      const intersects = this.raycaster.intersectObjects(hitboxes, false)
      document.body.style.cursor = intersects.length > 0 ? 'pointer' : 'default'
    }
  }

  _enterShop() {
    this.cameraController.enterShop()
    document.body.style.cursor = 'grab'
  }

  _openDisplayCase(data, hitObject) {
    // 计算展柜世界坐标
    const worldPos = new THREE.Vector3()
    hitObject.getWorldPosition(worldPos)

    // 获取展柜的世界旋转角
    const worldRot = new THREE.Euler()
    hitObject.getWorldQuaternion(new THREE.Quaternion()).toEuler(worldRot)

    // 聚焦到展柜
    this.cameraController.focusOnDisplayCase(worldPos, worldRot.y)

    // 显示详情面板
    setTimeout(() => {
      this.detailPanel.show(data)
    }, 800)

    document.body.style.cursor = 'default'

    // 关闭事件
    this.detailPanel.onClose(() => {
      this.cameraController.returnToInterior()
      document.body.style.cursor = 'grab'
    })
  }

  _animate() {
    requestAnimationFrame(this._animate)

    const delta = this.clock.getDelta()

    // 相机更新
    if (this.cameraController) {
      this.cameraController.update(delta)
    }

    // 粒子漂浮
    if (this.particles) {
      const positions = this.particles.geometry.attributes.position
      const time = this.clock.elapsedTime
      for (let i = 0; i < positions.count; i++) {
        const y = positions.getY(i)
        positions.setY(i, y + Math.sin(time * 0.5 + i) * 0.002)
      }
      positions.needsUpdate = true
      this.particles.rotation.y += 0.0005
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
