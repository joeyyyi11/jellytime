import * as THREE from 'three'
import gsap from 'gsap'

/**
 * 相机控制器
 * 负责：店外视角 → 进门推进 → 店内漫游 → 展柜聚焦
 * 状态机：exterior（店外）→ entering（推进中）→ interior（店内漫游）→ focusing（展柜聚焦）
 */
export class CameraController {
  constructor(camera, domElement) {
    this.camera = camera
    this.domElement = domElement

    this.state = 'exterior' // exterior | entering | interior | focusing

    // 店内漫游的目标旋转角（用鼠标拖动控制视角左右转动）
    this.targetYaw = 0    // 左右
    this.targetPitch = 0  // 上下（限制范围）
    this.currentYaw = 0
    this.currentPitch = 0

    // 店内相机位置锚点
    this.anchorPos = new THREE.Vector3(0, 1.6, 1.5)  // 店内站立位置
    this.lookAtTarget = new THREE.Vector3(0, 1.5, -2) // 默认看向前方

    // 拖动参数
    this.isDragging = false
    this.lastX = 0
    this.lastY = 0
    this.dragSensitivity = 0.005

    // 自动轻微晃动（梦核感）
    this.idleTime = 0

    this._bindEvents()
  }

  _bindEvents() {
    const el = this.domElement

    el.addEventListener('mousedown', (e) => this._onPointerDown(e.clientX, e.clientY))
    el.addEventListener('mousemove', (e) => this._onPointerMove(e.clientX, e.clientY))
    el.addEventListener('mouseup', () => this._onPointerUp())
    el.addEventListener('mouseleave', () => this._onPointerUp())

    // 触摸
    el.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        this._onPointerDown(e.touches[0].clientX, e.touches[0].clientY)
      }
    })
    el.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1) {
        this._onPointerMove(e.touches[0].clientX, e.touches[0].clientY)
      }
    })
    el.addEventListener('touchend', () => this._onPointerUp())
  }

  _onPointerDown(x, y) {
    if (this.state !== 'interior') return
    this.isDragging = true
    this.lastX = x
    this.lastY = y
  }

  _onPointerMove(x, y) {
    if (!this.isDragging || this.state !== 'interior') return
    const dx = x - this.lastX
    const dy = y - this.lastY
    this.lastX = x
    this.lastY = y

    this.targetYaw -= dx * this.dragSensitivity
    this.targetPitch -= dy * this.dragSensitivity

    // 限制俯仰角
    this.targetPitch = Math.max(-0.4, Math.min(0.5, this.targetPitch))
    // 限制偏航角（不能转太夸张）
    this.targetYaw = Math.max(-0.8, Math.min(0.8, this.targetYaw))
  }

  _onPointerUp() {
    this.isDragging = false
  }

  /**
   * 播放进门动画：从店外推进到店内
   */
  enterShop() {
    if (this.state !== 'exterior') return
    this.state = 'entering'

    const tl = gsap.timeline({
      onComplete: () => {
        this.state = 'interior'
        this.targetYaw = 0
        this.targetPitch = 0
      },
    })

    // 起始位置（店外正前方）
    const startPos = new THREE.Vector3(0, 2.2, 8)
    const startLook = new THREE.Vector3(0, 2.2, 0)

    // 结束位置（店内）
    const endPos = this.anchorPos.clone()
    const endLook = this.lookAtTarget.clone()

    this.camera.position.copy(startPos)
    const currentLook = startLook.clone()

    // 推进动画
    tl.to(
      {},
      {
        duration: 2.5,
        ease: 'power2.inOut',
        onUpdate: function () {
          const t = this.progress()
          // 缓动曲线
          const eased = t

          // 位置插值
          this.camera.position.lerpVectors(startPos, endPos, eased)

          // 视线插值
          currentLook.lerpVectors(startLook, endLook, eased)
          this.camera.lookAt(currentLook)
        }.bind(this),
      }
    )

    return tl
  }

  /**
   * 聚焦到某个展柜
   */
  focusOnDisplayCase(casePosition, caseRotation = 0) {
    if (this.state === 'entering' || this.state === 'focusing') return

    const prevState = this.state
    this.state = 'focusing'

    // 计算展柜前方的观察位置
    // 展柜朝向：rotation.y = 0 表示面向 +z，相机应该在 +z 一侧
    // 展柜朝向：rotation.y = PI 表示面向 -z，相机应该在 -z 一侧
    const distance = 2.2
    const offsetX = Math.sin(caseRotation) * distance
    const offsetZ = Math.cos(caseRotation) * distance

    const targetPos = new THREE.Vector3(
      casePosition.x + offsetX,
      casePosition.y,
      casePosition.z + offsetZ
    )

    const targetLook = new THREE.Vector3(
      casePosition.x,
      casePosition.y,
      casePosition.z
    )

    const startPos = this.camera.position.clone()
    const startLook = new THREE.Vector3()
    this.camera.getWorldDirection(startLook)
    startLook.add(this.camera.position)

    const tl = gsap.timeline({
      onComplete: () => {
        // 保持聚焦状态
      },
    })

    const lookTarget = targetLook.clone()

    tl.to(
      {},
      {
        duration: 1.5,
        ease: 'power2.inOut',
        onUpdate: function () {
          const t = this.progress()
          this.camera.position.lerpVectors(startPos, targetPos, t)

          const look = startLook.clone().lerp(lookTarget, t)
          this.camera.lookAt(look)
        }.bind(this),
      }
    )

    this._prevState = prevState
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
    const endLook = new THREE.Vector3(0, 1.5, -2)

    const tl = gsap.timeline({
      onComplete: () => {
        this.state = 'interior'
      },
    })

    tl.to(
      {},
      {
        duration: 1.2,
        ease: 'power2.inOut',
        onUpdate: function () {
          const t = this.progress()
          this.camera.position.lerpVectors(startPos, endPos, t)

          const look = startLook.clone().lerp(endLook, t)
          this.camera.lookAt(look)
        }.bind(this),
      }
    )

    return tl
  }

  /**
   * 每帧更新（处理店内拖动视角 + 空闲微晃动）
   */
  update(delta) {
    if (this.state === 'exterior') {
      // 店外：轻微的呼吸感
      this.idleTime += delta
      const breath = Math.sin(this.idleTime * 0.5) * 0.05
      this.camera.position.y = 2.2 + breath
      this.camera.lookAt(0, 2.2, 0)
      return
    }

    if (this.state === 'interior') {
      // 平滑插值拖动
      this.currentYaw += (this.targetYaw - this.currentYaw) * 0.08
      this.currentPitch += (this.targetPitch - this.currentPitch) * 0.08

      // 空闲微晃动
      this.idleTime += delta
      const idleX = Math.sin(this.idleTime * 0.3) * 0.02
      const idleY = Math.sin(this.idleTime * 0.4) * 0.015

      // 基于锚点位置 + 旋转偏移
      const radius = 0.3 // 头部微动半径
      const x = this.anchorPos.x + Math.sin(this.currentYaw) * radius + idleX
      const y = this.anchorPos.y + this.currentPitch * 0.5 + idleY
      const z = this.anchorPos.z - Math.cos(this.currentYaw) * radius

      this.camera.position.set(x, y, z)

      // 看向正前方稍远处
      const lookDist = 5
      const lookX = x + Math.sin(this.currentYaw) * lookDist
      const lookY = y + this.currentPitch * lookDist * 0.3
      const lookZ = z - Math.cos(this.currentYaw) * lookDist

      this.camera.lookAt(lookX, lookY, lookZ)
    }

    // entering / focusing 状态下由 gsap 控制相机，这里不动
  }
}
