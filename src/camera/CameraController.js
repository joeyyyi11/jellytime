import * as THREE from 'three'
import gsap from 'gsap'

/**
 * 相机控制器
 * 状态机：exterior（店外正视）→ entering（穿门推进）→ interior（店内漫游）→ focusing（展柜聚焦）
 */
export class CameraController {
  constructor(camera, domElement) {
    this.camera = camera
    this.domElement = domElement

    this.state = 'exterior'

    // 店内漫游视角参数
    this.targetYaw = 0
    this.targetPitch = -0.05
    this.currentYaw = 0
    this.currentPitch = -0.05

    // 店内站立锚点
    this.anchorPos = new THREE.Vector3(-1.5, 1.6, -2.2)
    this.lookAtTarget = new THREE.Vector3(0, 1.5, -6)

    // 拖动控制
    this.isDragging = false
    this.lastX = 0
    this.lastY = 0
    this.dragSensitivity = 0.004

    this.idleTime = 0
    this._bindEvents()
  }

  _bindEvents() {
    const el = this.domElement
    el.addEventListener('mousedown', (e) => this._onPointerDown(e.clientX, e.clientY))
    el.addEventListener('mousemove', (e) => this._onPointerMove(e.clientX, e.clientY))
    el.addEventListener('mouseup', () => this._onPointerUp())
    el.addEventListener('mouseleave', () => this._onPointerUp())

    el.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) this._onPointerDown(e.touches[0].clientX, e.touches[0].clientY)
    }, { passive: true })
    el.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1) this._onPointerMove(e.touches[0].clientX, e.touches[0].clientY)
    }, { passive: true })
    el.addEventListener('touchend', () => this._onPointerUp())
  }

  _onPointerDown(x, y) {
    if (this.state !== 'interior') return
    this.isDragging = true
    this.lastX = x
    this.lastY = y
    document.body.style.cursor = 'grabbing'
  }

  _onPointerMove(x, y) {
    if (!this.isDragging || this.state !== 'interior') return
    const dx = x - this.lastX
    const dy = y - this.lastY
    this.lastX = x
    this.lastY = y

    this.targetYaw -= dx * this.dragSensitivity
    this.targetPitch -= dy * this.dragSensitivity
    this.targetPitch = Math.max(-0.5, Math.min(0.4, this.targetPitch))
    this.targetYaw = Math.max(-1.2, Math.min(1.2, this.targetYaw))
  }

  _onPointerUp() {
    if (this.isDragging && this.state === 'interior') {
      document.body.style.cursor = 'grab'
    }
    this.isDragging = false
  }

  /**
   * 进门动画：店外 → 穿过门洞 → 店内
   */
  enterShop() {
    if (this.state !== 'exterior') return
    this.state = 'entering'

    const endPos = this.anchorPos.clone()
    const endLook = this.lookAtTarget.clone()

    // 门的位置（Building.js 中 DOOR_X = -2.5）
    const doorX = -2.5

    // 路径：店外 → 门口 → 进入并转向店内
    const waypoints = [
      { pos: new THREE.Vector3(0, 1.8, 6), look: new THREE.Vector3(0, 2.0, 0), dur: 0.1 },
      { pos: new THREE.Vector3(doorX, 1.6, 1.5), look: new THREE.Vector3(doorX, 1.7, -1), dur: 0.6 },
      { pos: new THREE.Vector3(doorX, 1.6, -1.0), look: new THREE.Vector3(doorX - 0.5, 1.5, -4), dur: 0.7 },
      { pos: endPos, look: endLook, dur: 1.0 },
    ]

    const tl = gsap.timeline({
      onComplete: () => {
        this.state = 'interior'
        this.targetYaw = 0
        this.targetPitch = -0.05
        this.currentYaw = 0
        this.currentPitch = -0.05
        document.body.style.cursor = 'grab'
      },
    })

    let prevPos = waypoints[0].pos.clone()
    let prevLook = waypoints[0].look.clone()
    const controller = this

    waypoints.forEach((wp, i) => {
      if (i === 0) return
      const startPos = prevPos.clone()
      const startLook = prevLook.clone()
      const targetPos = wp.pos.clone()
      const targetLook = wp.look.clone()
      const curLook = startLook.clone()

      tl.to({}, {
        duration: wp.dur,
        ease: i === waypoints.length - 1 ? 'power2.out' : 'power1.inOut',
        onUpdate: function () {
          const t = this.progress()
          controller.camera.position.lerpVectors(startPos, targetPos, t)
          curLook.lerpVectors(startLook, targetLook, t)
          controller.camera.lookAt(curLook)
        },
      })

      prevPos = wp.pos
      prevLook = wp.look
    })

    return tl
  }

  /**
   * 聚焦展柜
   */
  focusOnDisplayCase(casePosition, caseRotation = 0) {
    if (this.state === 'entering' || this.state === 'focusing') return

    this.state = 'focusing'
    document.body.style.cursor = 'default'

    // 根据展柜朝向计算观察位置
    const distance = 2.0
    const offsetX = Math.sin(caseRotation) * distance
    const offsetZ = Math.cos(caseRotation) * distance

    const targetPos = new THREE.Vector3(
      casePosition.x + offsetX,
      casePosition.y - 0.2,
      casePosition.z + offsetZ
    )
    const targetLook = new THREE.Vector3(
      casePosition.x,
      casePosition.y + 0.1,
      casePosition.z
    )

    const startPos = this.camera.position.clone()
    const startLook = new THREE.Vector3()
    this.camera.getWorldDirection(startLook)
    startLook.add(this.camera.position)

    const lookTarget = targetLook.clone()
    const tl = gsap.timeline()
    const controller = this

    tl.to({}, {
      duration: 1.2,
      ease: 'power2.inOut',
      onUpdate: function () {
        const t = this.progress()
        controller.camera.position.lerpVectors(startPos, targetPos, t)
        const look = startLook.clone().lerp(lookTarget, t)
        controller.camera.lookAt(look)
      },
    })

    return tl
  }

  /**
   * 从展柜聚焦回到店内漫游
   */
  returnToInterior() {
    if (this.state !== 'focusing') return
    this.state = 'entering'

    const startPos = this.camera.position.clone()
    const startLook = new THREE.Vector3()
    this.camera.getWorldDirection(startLook)
    startLook.add(this.camera.position)

    const endPos = this.anchorPos.clone()
    const endLook = this.lookAtTarget.clone()

    const tl = gsap.timeline({
      onComplete: () => {
        this.state = 'interior'
        document.body.style.cursor = 'grab'
      },
    })
    const controller = this

    tl.to({}, {
      duration: 1.0,
      ease: 'power2.inOut',
      onUpdate: function () {
        const t = this.progress()
        controller.camera.position.lerpVectors(startPos, endPos, t)
        const look = startLook.clone().lerp(endLook, t)
        controller.camera.lookAt(look)
      },
    })

    return tl
  }

  /**
   * 每帧更新
   */
  update(delta) {
    if (this.state === 'exterior') {
      // 店外：极轻微呼吸感
      this.idleTime += delta
      const breath = Math.sin(this.idleTime * 0.4) * 0.03
      this.camera.position.y = 1.8 + breath
      this.camera.lookAt(0, 2.0, 0)
      return
    }

    if (this.state === 'interior') {
      // 平滑插值
      this.currentYaw += (this.targetYaw - this.currentYaw) * 0.08
      this.currentPitch += (this.targetPitch - this.currentPitch) * 0.08

      // 空闲微晃动
      this.idleTime += delta
      const idleX = Math.sin(this.idleTime * 0.3) * 0.015
      const idleY = Math.sin(this.idleTime * 0.4) * 0.01

      // 基于锚点位置 + 旋转偏移
      const radius = 0.15
      const x = this.anchorPos.x + Math.sin(this.currentYaw) * radius + idleX
      const y = this.anchorPos.y + this.currentPitch * 0.3 + idleY
      const z = this.anchorPos.z - Math.cos(this.currentYaw) * radius

      this.camera.position.set(x, y, z)

      // 视线
      const lookDist = 6
      const lookX = x + Math.sin(this.currentYaw) * lookDist
      const lookY = y + this.currentPitch * lookDist * 0.4 + 0.2
      const lookZ = z - Math.cos(this.currentYaw) * lookDist

      this.camera.lookAt(lookX, lookY, lookZ)
    }
  }
}
