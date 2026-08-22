import * as THREE from 'three'

/**
 * 展柜组件
 * 每个展柜挂在墙上，展示一段旅行记忆
 */
export class DisplayCase {
  /**
   * @param {Object} data - 展柜数据（来自 collections.js）
   */
  constructor(data) {
    this.data = data
    this.group = new THREE.Group()
    this.hitbox = null
    this.build()

    // 设置位置和朝向
    if (data.position) {
      this.group.position.set(data.position.x, data.position.y, data.position.z)
    }
    if (data.rotation?.y !== undefined) {
      this.group.rotation.y = data.rotation.y
    }
  }

  build() {
    const W = 1.8   // 展柜宽
    const H = 2.2   // 展柜高
    const D = 0.25  // 展柜厚度（凸出于墙）
    const FRAME_COLOR = 0x5a6b4a
    const SHELF_COLOR = 0xf0e8c8

    const frameMat = new THREE.MeshStandardMaterial({
      color: FRAME_COLOR,
      roughness: 0.5,
      metalness: 0.2,
    })

    const shelfMat = new THREE.MeshStandardMaterial({
      color: SHELF_COLOR,
      roughness: 0.7,
    })

    // ========== 外框 ==========
    const frameThickness = 0.08
    // 上框
    this.addBox(W + frameThickness * 2, frameThickness, D, 0, H / 2 - frameThickness / 2, 0, frameMat)
    // 下框
    this.addBox(W + frameThickness * 2, frameThickness, D, 0, -H / 2 + frameThickness / 2, 0, frameMat)
    // 左框
    this.addBox(frameThickness, H, D, -W / 2 - frameThickness / 2, 0, 0, frameMat)
    // 右框
    this.addBox(frameThickness, H, D, W / 2 + frameThickness / 2, 0, 0, frameMat)

    // ========== 背板 ==========
    const backPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(W, H),
      new THREE.MeshStandardMaterial({
        color: 0xfaf4dc,
        roughness: 0.9,
      })
    )
    backPanel.position.z = -D / 2 + 0.01
    this.group.add(backPanel)

    // ========== 隔板 ==========
    const shelfCount = 3
    const shelfGap = H / (shelfCount + 1)
    const shelfGeo = new THREE.BoxGeometry(W - 0.1, 0.04, D - 0.05)

    for (let i = 1; i <= shelfCount; i++) {
      const shelf = new THREE.Mesh(shelfGeo, shelfMat)
      shelf.position.y = -H / 2 + i * shelfGap
      shelf.position.z = 0
      this.group.add(shelf)
    }

    // ========== 玻璃门（前侧透明玻璃） ==========
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0e8d0,
      transmission: 0.8,
      roughness: 0.05,
      thickness: 0.05,
      ior: 1.5,
      transparent: true,
      opacity: 0.5,
      clearcoat: 1.0,
    })
    const glassDoor = new THREE.Mesh(
      new THREE.PlaneGeometry(W - 0.05, H - 0.05),
      glassMat
    )
    glassDoor.position.z = D / 2
    this.group.add(glassDoor)

    // ========== 标题文字区域 ==========
    // 用平面 + canvas 纹理做标题
    const titleCanvas = this.makeTextTexture(this.data.title, W * 0.8, 0.4, '#3d4a30')
    const titleMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(W * 0.8, 0.3),
      new THREE.MeshBasicMaterial({
        map: titleCanvas,
        transparent: true,
      })
    )
    titleMesh.position.set(0, H / 2 - 0.3, D / 2 + 0.01)
    this.group.add(titleMesh)

    // 日期小字
    if (this.data.period) {
      const periodCanvas = this.makeTextTexture(this.data.period, W * 0.5, 0.25, '#8a9b70', 18)
      const periodMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(W * 0.5, 0.2),
        new THREE.MeshBasicMaterial({
          map: periodCanvas,
          transparent: true,
        })
      )
      periodMesh.position.set(0, H / 2 - 0.55, D / 2 + 0.01)
      this.group.add(periodMesh)
    }

    // ========== 占位装饰（以后可以替换成真实图片） ==========
    // 在展柜里放几个小方块代替图片/物品，让场景不那么空
    const placeholderColors = [0x9bb87a, 0xe6d77a, 0xc4d89c, 0xd4c66a]
    for (let i = 0; i < shelfCount; i++) {
      const y = -H / 2 + (i + 0.5) * shelfGap
      for (let j = 0; j < 2; j++) {
        const size = 0.2 + Math.random() * 0.2
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(size, size * (0.8 + Math.random() * 0.6), size * 0.6),
          new THREE.MeshStandardMaterial({
            color: placeholderColors[Math.floor(Math.random() * placeholderColors.length)],
            roughness: 0.6,
          })
        )
        box.position.set(
          (j - 0.5) * (W * 0.5) + (Math.random() - 0.5) * 0.2,
          y + 0.02,
          0
        )
        box.castShadow = true
        this.group.add(box)
      }
    }

    // ========== 点击热区 ==========
    const hitbox = new THREE.Mesh(
      new THREE.PlaneGeometry(W + 0.3, H + 0.3),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
    )
    hitbox.position.z = D / 2 + 0.15
    hitbox.userData = { type: 'displayCase', data: this.data }
    this.group.add(hitbox)
    this.hitbox = hitbox
  }

  addBox(w, h, d, x, y, z, mat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
    mesh.position.set(x, y, z)
    this.group.add(mesh)
  }

  makeTextTexture(text, width, height, color = '#333', fontSize = 28) {
    const canvas = document.createElement('canvas')
    const pixelW = Math.floor(width * 512)
    const pixelH = Math.floor(height * 512)
    canvas.width = pixelW
    canvas.height = pixelH
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, pixelW, pixelH)
    ctx.fillStyle = color
    ctx.font = `500 ${fontSize}px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, pixelW / 2, pixelH / 2)

    const texture = new THREE.CanvasTexture(canvas)
    texture.needsUpdate = true
    return texture
  }

  getObject() {
    return this.group
  }

  getHitbox() {
    return this.hitbox
  }
}
