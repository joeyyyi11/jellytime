import * as THREE from 'three'
import { GlassBlocks } from './GlassBlocks.js'

/**
 * 商店建筑主体（外观）
 * 正面视角：左侧拱形玻璃门 + 右侧大落地橱窗
 * 墙面使用 Shape + ExtrudeGeometry 挖出真实门洞和窗洞
 */
export class Building {
  constructor() {
    this.group = new THREE.Group()
    this.door = null // 门的交互热区
    this.build()
  }

  build() {
    // ===== 尺寸常量 =====
    const W = 10          // 建筑总宽
    const H = 5.2         // 建筑总高
    const T = 0.25        // 墙体厚度

    // 拱形门（左侧）
    const DOOR_X = -2.5
    const DOOR_W = 1.8
    const DOOR_RECT_H = 2.2
    const DOOR_ARCH_R = DOOR_W / 2
    const DOOR_TOTAL_H = DOOR_RECT_H + DOOR_ARCH_R // 3.1

    // 落地橱窗（右侧）
    const WIN_X = 2.3
    const WIN_W = 4.0
    const WIN_H = 2.7
    const WIN_BOTTOM = 0.25
    const WIN_TOP = WIN_BOTTOM + WIN_H // 2.95

    const WALL_COLOR = 0xede4c8
    const FRAME_COLOR = 0xc8b878
    const TRIM_COLOR = 0xb8a868

    // ================================================================
    //  1. 墙体（Shape 挖洞 + ExtrudeGeometry）
    // ================================================================
    const wallShape = new THREE.Shape()
    wallShape.moveTo(-W / 2, 0)
    wallShape.lineTo(W / 2, 0)
    wallShape.lineTo(W / 2, H)
    wallShape.lineTo(-W / 2, H)
    wallShape.lineTo(-W / 2, 0)

    // --- 拱形门洞 ---
    const doorHole = new THREE.Path()
    doorHole.moveTo(DOOR_X - DOOR_W / 2, 0)
    doorHole.lineTo(DOOR_X - DOOR_W / 2, DOOR_RECT_H)
    doorHole.absarc(DOOR_X, DOOR_RECT_H, DOOR_ARCH_R, Math.PI, 0, false)
    doorHole.lineTo(DOOR_X + DOOR_W / 2, 0)
    wallShape.holes.push(doorHole)

    // --- 矩形窗洞 ---
    const winHole = new THREE.Path()
    winHole.moveTo(WIN_X - WIN_W / 2, WIN_BOTTOM)
    winHole.lineTo(WIN_X + WIN_W / 2, WIN_BOTTOM)
    winHole.lineTo(WIN_X + WIN_W / 2, WIN_TOP)
    winHole.lineTo(WIN_X - WIN_W / 2, WIN_TOP)
    winHole.lineTo(WIN_X - WIN_W / 2, WIN_BOTTOM)
    wallShape.holes.push(winHole)

    const wallGeo = new THREE.ExtrudeGeometry(wallShape, {
      depth: T,
      bevelEnabled: false,
    })
    wallGeo.translate(0, 0, -T) // 正面在 z=0，向 -z 挤出
    wallGeo.computeVertexNormals()

    const wallMat = new THREE.MeshStandardMaterial({
      color: WALL_COLOR,
      roughness: 0.92,
      metalness: 0.0,
    })
    const wall = new THREE.Mesh(wallGeo, wallMat)
    wall.castShadow = true
    wall.receiveShadow = true
    this.group.add(wall)

    // ================================================================
    //  2. 拱形玻璃门
    // ================================================================
    const doorGlassShape = new THREE.Shape()
    doorGlassShape.moveTo(-DOOR_W / 2 + 0.06, 0.05)
    doorGlassShape.lineTo(-DOOR_W / 2 + 0.06, DOOR_RECT_H - 0.02)
    doorGlassShape.absarc(0, DOOR_RECT_H - 0.02, DOOR_W / 2 - 0.06, Math.PI, 0, false)
    doorGlassShape.lineTo(DOOR_W / 2 - 0.06, 0.05)
    doorGlassShape.lineTo(-DOOR_W / 2 + 0.06, 0.05)

    const doorGlassGeo = new THREE.ShapeGeometry(doorGlassShape)
    const doorGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xc2d8ae,
      transparent: true,
      opacity: 0.38,
      roughness: 0.08,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      side: THREE.DoubleSide,
      envMapIntensity: 0.5,
    })
    const doorGlass = new THREE.Mesh(doorGlassGeo, doorGlassMat)
    doorGlass.position.set(DOOR_X, 0, 0.02)
    this.group.add(doorGlass)

    const doorHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(DOOR_W, DOOR_TOTAL_H, 0.12),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    )
    doorHitbox.position.set(DOOR_X, DOOR_TOTAL_H / 2, 0.08)
    this.group.add(doorHitbox)
    this.door = doorHitbox

    // 门框 - 立柱
    const jambMat = new THREE.MeshStandardMaterial({
      color: FRAME_COLOR,
      roughness: 0.5,
      metalness: 0.15,
    })
    const jambW = 0.09
    const jambD = 0.1
    // 左立柱
    const leftJamb = new THREE.Mesh(
      new THREE.BoxGeometry(jambW, DOOR_RECT_H, jambD), jambMat
    )
    leftJamb.position.set(DOOR_X - DOOR_W / 2 - jambW / 2, DOOR_RECT_H / 2, 0.04)
    this.group.add(leftJamb)
    // 右立柱
    const rightJamb = leftJamb.clone()
    rightJamb.position.x = DOOR_X + DOOR_W / 2 + jambW / 2
    this.group.add(rightJamb)

    // 门框 - 拱形上沿（半圆环）
    const archGeo = new THREE.TorusGeometry(
      DOOR_ARCH_R + jambW / 2, jambW / 2, 8, 32, Math.PI
    )
    const archFrame = new THREE.Mesh(archGeo, jambMat)
    archFrame.position.set(DOOR_X, DOOR_RECT_H, 0.04)
    this.group.add(archFrame)

    // 门把手
    const handleMat = new THREE.MeshStandardMaterial({
      color: 0xd4b850,
      roughness: 0.25,
      metalness: 0.8,
    })
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.22, 12),
      handleMat
    )
    handle.position.set(DOOR_X + DOOR_W / 2 - 0.18, 1.1, 0.1)
    this.group.add(handle)
    // 门把手底座
    const handleBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12),
      handleMat
    )
    handleBase.rotation.x = Math.PI / 2
    handleBase.position.set(DOOR_X + DOOR_W / 2 - 0.16, 1.1, 0.08)
    this.group.add(handleBase)

    // 门上方小窗格横条
    const mullionMat = new THREE.MeshStandardMaterial({
      color: FRAME_COLOR, roughness: 0.5, metalness: 0.15,
    })
    const doorMullion = new THREE.Mesh(
      new THREE.BoxGeometry(DOOR_W - 0.1, 0.04, 0.04),
      mullionMat
    )
    doorMullion.position.set(DOOR_X, DOOR_RECT_H * 0.55, 0.07)
    this.group.add(doorMullion)

    // 门内暖色光（从店内透出）
    const doorGlow = new THREE.PointLight(0xffe8b0, 0.6, 4, 2)
    doorGlow.position.set(DOOR_X, 1.8, -0.8)
    this.group.add(doorGlow)
    this.doorGlow = doorGlow

    // ================================================================
    //  3. 落地橱窗
    // ================================================================
    // 橱窗内背景
    const displayBg = new THREE.Mesh(
      new THREE.PlaneGeometry(WIN_W - 0.15, WIN_H - 0.15),
      new THREE.MeshStandardMaterial({
        color: 0xf7edd0,
        roughness: 0.95,
      })
    )
    displayBg.position.set(WIN_X, WIN_BOTTOM + WIN_H / 2, -0.22)
    this.group.add(displayBg)

    // 橱窗玻璃
    const winGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xc8dcc0,
      transparent: true,
      opacity: 0.3,
      roughness: 0.05,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      side: THREE.DoubleSide,
    })
    const winGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(WIN_W - 0.1, WIN_H - 0.1),
      winGlassMat
    )
    winGlass.position.set(WIN_X, WIN_BOTTOM + WIN_H / 2, 0.02)
    this.group.add(winGlass)

    // 窗框
    const frameW = 0.08
    const frameD = 0.1
    const winFrameMat = new THREE.MeshStandardMaterial({
      color: FRAME_COLOR,
      roughness: 0.5,
      metalness: 0.15,
    })
    // 上框
    this._addBox(WIN_W + frameW * 2, frameW, frameD,
      WIN_X, WIN_TOP + frameW / 2, 0.04, winFrameMat)
    // 下框
    this._addBox(WIN_W + frameW * 2, frameW, frameD,
      WIN_X, WIN_BOTTOM - frameW / 2, 0.04, winFrameMat)
    // 左框
    this._addBox(frameW, WIN_H + frameW * 2, frameD,
      WIN_X - WIN_W / 2 - frameW / 2, WIN_BOTTOM + WIN_H / 2, 0.04, winFrameMat)
    // 右框
    this._addBox(frameW, WIN_H + frameW * 2, frameD,
      WIN_X + WIN_W / 2 + frameW / 2, WIN_BOTTOM + WIN_H / 2, 0.04, winFrameMat)

    // 橱窗中竖框
    this._addBox(0.05, WIN_H - 0.1, 0.06,
      WIN_X, WIN_BOTTOM + WIN_H / 2, 0.06, winFrameMat)
    // 橱窗中横框
    this._addBox(WIN_W - 0.1, 0.05, 0.06,
      WIN_X, WIN_BOTTOM + WIN_H * 0.55, 0.06, winFrameMat)

    // 橱窗内展示架
    const shelfMat = new THREE.MeshStandardMaterial({
      color: 0xd4c498, roughness: 0.7,
    })
    // 下层台面
    this._addBox(WIN_W - 0.3, 0.04, 0.35,
      WIN_X, WIN_BOTTOM + 0.5, -0.15, shelfMat)
    // 上层台面
    this._addBox(WIN_W - 0.3, 0.04, 0.3,
      WIN_X, WIN_BOTTOM + 1.5, -0.15, shelfMat)

    // 橱窗内摆件（彩色方块代表展品）
    const souvenirColors = [0xe8a080, 0x88b8a0, 0xd4a060, 0xa0b8d4, 0xd488a0]
    const positions = [
      { x: WIN_X - 1.2, y: WIN_BOTTOM + 0.7, s: 0.18 },
      { x: WIN_X - 0.3, y: WIN_BOTTOM + 0.65, s: 0.22 },
      { x: WIN_X + 0.8, y: WIN_BOTTOM + 0.72, s: 0.16 },
      { x: WIN_X - 0.8, y: WIN_BOTTOM + 1.7, s: 0.15 },
      { x: WIN_X + 0.5, y: WIN_BOTTOM + 1.68, s: 0.2 },
      { x: WIN_X + 1.3, y: WIN_BOTTOM + 1.75, s: 0.13 },
    ]
    positions.forEach((p, i) => {
      const obj = new THREE.Mesh(
        new THREE.BoxGeometry(p.s, p.s * 1.2, p.s),
        new THREE.MeshStandardMaterial({
          color: souvenirColors[i % souvenirColors.length],
          roughness: 0.4,
          metalness: 0.05,
        })
      )
      obj.position.set(p.x, p.y, -0.12)
      obj.castShadow = true
      this.group.add(obj)
    })

    // 圆形小摆件
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 16),
      new THREE.MeshStandardMaterial({
        color: 0x88b8a0, roughness: 0.2, metalness: 0.1,
      })
    )
    sphere.position.set(WIN_X + 1.5, WIN_BOTTOM + 0.62, -0.12)
    this.group.add(sphere)

    // 橱窗内暖色光
    const winGlow = new THREE.PointLight(0xfff0c0, 0.5, 3, 2)
    winGlow.position.set(WIN_X, 2.0, -0.5)
    this.group.add(winGlow)

    // ================================================================
    //  4. 招牌
    // ================================================================
    const signY = 4.15
    const signW = 4.2
    const signH = 0.7

    // 招牌底板
    const signBg = new THREE.Mesh(
      new THREE.BoxGeometry(signW, signH, 0.1),
      new THREE.MeshStandardMaterial({
        color: 0xfaf4dc,
        roughness: 0.6,
        metalness: 0.0,
      })
    )
    signBg.position.set(0, signY, 0.08)
    signBg.castShadow = true
    this.group.add(signBg)

    // 招牌边框
    const signBorderMat = new THREE.MeshStandardMaterial({
      color: TRIM_COLOR, roughness: 0.5, metalness: 0.2,
    })
    this._addBox(signW + 0.1, 0.05, 0.12, 0, signY + signH / 2, 0.1, signBorderMat)
    this._addBox(signW + 0.1, 0.05, 0.12, 0, signY - signH / 2, 0.1, signBorderMat)
    this._addBox(0.05, signH, 0.12, -signW / 2 - 0.025, signY, 0.1, signBorderMat)
    this._addBox(0.05, signH, 0.12, signW / 2 + 0.025, signY, 0.1, signBorderMat)

    // 招牌文字（Canvas 纹理）
    const signCanvas = document.createElement('canvas')
    signCanvas.width = 1024
    signCanvas.height = 256
    const sCtx = signCanvas.getContext('2d')
    sCtx.fillStyle = '#faf4dc'
    sCtx.fillRect(0, 0, 1024, 256)
    sCtx.fillStyle = '#5a6b4a'
    sCtx.font = 'bold 96px Georgia, "Times New Roman", serif'
    sCtx.textAlign = 'center'
    sCtx.textBaseline = 'middle'
    sCtx.fillText('j e l l y t i m e', 512, 110)
    sCtx.font = '28px "PingFang SC", "Microsoft YaHei", sans-serif'
    sCtx.fillStyle = '#8a9a6a'
    sCtx.letterSpacing = '6px'
    sCtx.fillText('旅 行 影 像', 512, 185)

    const signTexture = new THREE.CanvasTexture(signCanvas)
    signTexture.anisotropy = 4
    signTexture.colorSpace = THREE.SRGBColorSpace
    const signText = new THREE.Mesh(
      new THREE.PlaneGeometry(signW - 0.2, signH - 0.15),
      new THREE.MeshBasicMaterial({
        map: signTexture,
        transparent: true,
      })
    )
    signText.position.set(0, signY, 0.14)
    this.group.add(signText)

    // 招牌上下果冻砖装饰条
    const topTrim = GlassBlocks.createBand({
      width: signW + 0.6,
      height: 0.16,
      blockSize: 0.12,
      depth: 0.12,
      colors: ['#e6d77a', '#d4c66a', '#c8b85a', '#f0e090'],
    })
    topTrim.position.set(0, signY + signH / 2 + 0.13, 0.12)
    this.group.add(topTrim)

    const bottomTrim = GlassBlocks.createBand({
      width: signW + 0.6,
      height: 0.16,
      blockSize: 0.12,
      depth: 0.12,
      colors: ['#9bb87a', '#a8c88a', '#c4d89c', '#b0d090'],
    })
    bottomTrim.position.set(0, signY - signH / 2 - 0.13, 0.12)
    this.group.add(bottomTrim)

    // ================================================================
    //  5. 橱窗下方果冻砖带
    // ================================================================
    const winBand = GlassBlocks.createBand({
      width: WIN_W + 0.3,
      height: 0.28,
      blockSize: 0.13,
      depth: 0.14,
      colors: ['#9bb87a', '#c4d89c', '#b8d090', '#a8c88a', '#d4e4a8'],
    })
    winBand.position.set(WIN_X, WIN_BOTTOM - 0.25, 0.1)
    this.group.add(winBand)

    // ================================================================
    //  6. 屋顶 & 檐口
    // ================================================================
    const roofMat = new THREE.MeshStandardMaterial({
      color: 0xd8cc9c,
      roughness: 0.8,
    })
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(W + 0.5, 0.25, T + 0.4),
      roofMat
    )
    roof.position.set(0, H + 0.12, -T / 2)
    roof.castShadow = true
    this.group.add(roof)

    // 前檐突出
    const eave = new THREE.Mesh(
      new THREE.BoxGeometry(W + 0.7, 0.1, 0.35),
      roofMat
    )
    eave.position.set(0, H + 0.02, 0.1)
    this.group.add(eave)

    // ================================================================
    //  7. 踢脚线
    // ================================================================
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0xc8bc8a,
      roughness: 0.85,
    })
    const baseboard = new THREE.Mesh(
      new THREE.BoxGeometry(W + 0.1, 0.12, T + 0.05),
      baseMat
    )
    baseboard.position.set(0, 0.06, -T / 2)
    this.group.add(baseboard)

    // ================================================================
    //  8. 门阶 & 地垫
    // ================================================================
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(DOOR_W + 0.5, 0.08, 0.5),
      new THREE.MeshStandardMaterial({ color: 0xd0c8a0, roughness: 0.9 })
    )
    step.position.set(DOOR_X, 0.04, 0.25)
    step.receiveShadow = true
    this.group.add(step)

    const mat = new THREE.Mesh(
      new THREE.PlaneGeometry(DOOR_W + 0.1, 0.5),
      new THREE.MeshStandardMaterial({
        color: 0x8a9a6a,
        roughness: 0.95,
      })
    )
    mat.rotation.x = -Math.PI / 2
    mat.position.set(DOOR_X, 0.085, 0.45)
    this.group.add(mat)

    // ================================================================
    //  9. 门旁壁灯
    // ================================================================
    const lampArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.04, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.4, metalness: 0.6 })
    )
    lampArm.position.set(DOOR_X - DOOR_W / 2 - 0.2, 2.0, 0.08)
    this.group.add(lampArm)

    const lampGlobe = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 12, 12),
      new THREE.MeshStandardMaterial({
        color: 0xfff0c0,
        emissive: 0xffe8a0,
        emissiveIntensity: 0.6,
        roughness: 0.3,
      })
    )
    lampGlobe.position.set(DOOR_X - DOOR_W / 2 - 0.28, 1.95, 0.1)
    this.group.add(lampGlobe)

    // 壁灯光源
    const lampLight = new THREE.PointLight(0xffe8b0, 0.4, 3, 2)
    lampLight.position.set(DOOR_X - DOOR_W / 2 - 0.28, 1.95, 0.3)
    this.group.add(lampLight)

    // ================================================================
    //  10. 门旁绿植
    // ================================================================
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.12, 0.25, 12),
      new THREE.MeshStandardMaterial({ color: 0xc08858, roughness: 0.8 })
    )
    pot.position.set(DOOR_X + DOOR_W / 2 + 0.45, 0.125, 0.15)
    this.group.add(pot)

    const foliage = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0x7aa868, roughness: 0.8 })
    )
    foliage.position.set(DOOR_X + DOOR_W / 2 + 0.45, 0.45, 0.15)
    foliage.scale.set(1, 1.2, 1)
    this.group.add(foliage)

    // ================================================================
    //  11. 门的可点击热区
    // ================================================================
    const hitbox = new THREE.Mesh(
      new THREE.PlaneGeometry(DOOR_W + 0.5, DOOR_TOTAL_H + 0.3),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
    )
    hitbox.position.set(DOOR_X, DOOR_TOTAL_H / 2 + 0.05, 0.2)
    hitbox.userData = { type: 'door' }
    this.group.add(hitbox)
    this.door = hitbox
  }

  /** 辅助：加一个 Box 方块 */
  _addBox(w, h, d, x, y, z, mat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
    mesh.position.set(x, y, z)
    mesh.castShadow = true
    this.group.add(mesh)
    return mesh
  }

  getObject() {
    return this.group
  }
}
