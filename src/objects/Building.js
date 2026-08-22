import * as THREE from 'three'
import { GlassBlocks } from './GlassBlocks.js'

/**
 * 商店建筑主体（外观）
 */
export class Building {
  constructor() {
    this.group = new THREE.Group()
    this.door = null // 门的交互区域
    this.build()
  }

  build() {
    // ========== 尺寸参数 ==========
    const WIDTH = 10       // 建筑总宽
    const HEIGHT = 6       // 建筑总高
    const DEPTH = 2        // 建筑厚度
    const WALL_COLOR = 0xf0e8c8   // 米黄墙面
    const ROOF_COLOR = 0xe6d9b0   // 屋顶稍深

    const DOOR_WIDTH = 1.6
    const DOOR_HEIGHT = 2.8
    const DOOR_Y = DOOR_HEIGHT / 2

    const WINDOW_WIDTH = 3.6
    const WINDOW_HEIGHT = 2.4
    const WINDOW_Y = HEIGHT / 2 + 0.2
    const WINDOW_OFFSET_X = -2.6  // 橱窗在左

    // ========== 主墙体 ==========
    const wallMat = new THREE.MeshStandardMaterial({
      color: WALL_COLOR,
      roughness: 0.85,
      metalness: 0.0,
    })

    // 主体（BoxGeometry 的 front 面在 -z 方向）
    const bodyGeo = new THREE.BoxGeometry(WIDTH, HEIGHT, DEPTH)
    const body = new THREE.Mesh(bodyGeo, wallMat)
    body.position.y = HEIGHT / 2
    body.position.z = -DEPTH / 2
    this.group.add(body)

    // 挖出门窗的做法：用小方块把洞口做出来（简单版）
    // 为了不引入 BSP，这里用叠层方式：门和窗用玻璃+深色边框覆盖
    // 墙体洞口用深色矩形模拟

    // ---------- 橱窗 ----------
    // 橱窗凹陷背景
    const windowRecessMat = new THREE.MeshStandardMaterial({
      color: 0x3a3f2a,
      roughness: 0.9,
      metalness: 0.1,
    })
    const windowRecess = new THREE.Mesh(
      new THREE.PlaneGeometry(WINDOW_WIDTH, WINDOW_HEIGHT),
      windowRecessMat
    )
    windowRecess.position.set(WINDOW_OFFSET_X, WINDOW_Y, 0.01)
    this.group.add(windowRecess)

    // 橱窗玻璃
    const windowGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xc8dcc0,
      transmission: 0.7,
      roughness: 0.05,
      metalness: 0.0,
      thickness: 0.1,
      ior: 1.5,
      transparent: true,
      opacity: 0.6,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    })
    const windowGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(WINDOW_WIDTH - 0.2, WINDOW_HEIGHT - 0.2),
      windowGlassMat
    )
    windowGlass.position.set(WINDOW_OFFSET_X, WINDOW_Y, 0.05)
    this.group.add(windowGlass)

    // 橱窗边框
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x5a6b4a,
      roughness: 0.6,
      metalness: 0.2,
    })
    const frameThickness = 0.12
    const frameDepth = 0.15
    // 上边框
    this.addFrame(WINDOW_OFFSET_X, WINDOW_Y + WINDOW_HEIGHT / 2 - frameThickness / 2, 0.08,
      WINDOW_WIDTH, frameThickness, frameDepth, frameMat)
    // 下边框
    this.addFrame(WINDOW_OFFSET_X, WINDOW_Y - WINDOW_HEIGHT / 2 + frameThickness / 2, 0.08,
      WINDOW_WIDTH, frameThickness, frameDepth, frameMat)
    // 左边框
    this.addFrame(WINDOW_OFFSET_X - WINDOW_WIDTH / 2 + frameThickness / 2, WINDOW_Y, 0.08,
      frameThickness, WINDOW_HEIGHT, frameDepth, frameMat)
    // 右边框
    this.addFrame(WINDOW_OFFSET_X + WINDOW_WIDTH / 2 - frameThickness / 2, WINDOW_Y, 0.08,
      frameThickness, WINDOW_HEIGHT, frameDepth, frameMat)
    // 中竖框
    this.addFrame(WINDOW_OFFSET_X, WINDOW_Y, 0.08,
      frameThickness * 0.8, WINDOW_HEIGHT - 0.3, frameDepth * 0.7, frameMat)

    // ---------- 橱窗下方果冻砖装饰带 ----------
    const glassBand = GlassBlocks.createBand({
      width: WINDOW_WIDTH + 0.4,
      height: 0.45,
      blockSize: 0.18,
      depth: 0.18,
      colors: ['#9bb87a', '#e6d77a', '#c4d89c', '#d4c66a', '#b8d090'],
    })
    glassBand.position.set(WINDOW_OFFSET_X, WINDOW_Y - WINDOW_HEIGHT / 2 - 0.35, 0.1)
    this.group.add(glassBand)

    // ---------- 店门 ----------
    const doorX = WIDTH / 2 - DOOR_WIDTH / 2 - 0.8
    const doorMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4e4c0,
      transmission: 0.6,
      roughness: 0.1,
      thickness: 0.08,
      ior: 1.5,
      transparent: true,
      opacity: 0.7,
      clearcoat: 0.8,
    })

    // 门洞深色
    const doorHole = new THREE.Mesh(
      new THREE.PlaneGeometry(DOOR_WIDTH, DOOR_HEIGHT),
      new THREE.MeshStandardMaterial({ color: 0x2a2f1a, roughness: 0.9 })
    )
    doorHole.position.set(doorX, DOOR_Y, 0.01)
    this.group.add(doorHole)

    // 门玻璃（双开门）
    const leafWidth = (DOOR_WIDTH - frameThickness) / 2
    const leftDoor = new THREE.Mesh(
      new THREE.PlaneGeometry(leafWidth - 0.05, DOOR_HEIGHT - 0.2),
      doorMat
    )
    leftDoor.position.set(doorX - leafWidth / 2, DOOR_Y, 0.08)
    this.group.add(leftDoor)

    const rightDoor = new THREE.Mesh(
      new THREE.PlaneGeometry(leafWidth - 0.05, DOOR_HEIGHT - 0.2),
      doorMat.clone()
    )
    rightDoor.position.set(doorX + leafWidth / 2, DOOR_Y, 0.08)
    this.group.add(rightDoor)

    // 门框
    this.addFrame(doorX, DOOR_Y + DOOR_HEIGHT / 2 - frameThickness / 2, 0.1,
      DOOR_WIDTH + 0.1, frameThickness, frameDepth, frameMat)
    this.addFrame(doorX - DOOR_WIDTH / 2 - frameThickness / 2 + 0.05, DOOR_Y, 0.1,
      frameThickness, DOOR_HEIGHT + 0.1, frameDepth, frameMat)
    this.addFrame(doorX + DOOR_WIDTH / 2 + frameThickness / 2 - 0.05, DOOR_Y, 0.1,
      frameThickness, DOOR_HEIGHT + 0.1, frameDepth, frameMat)
    this.addFrame(doorX, DOOR_Y - DOOR_HEIGHT / 2 + frameThickness / 2, 0.1,
      DOOR_WIDTH + 0.1, frameThickness, frameDepth, frameMat)

    // 门把手
    const handleMat = new THREE.MeshStandardMaterial({
      color: 0xd4c66a,
      roughness: 0.3,
      metalness: 0.7,
    })
    const leftHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.25, 16),
      handleMat
    )
    leftHandle.position.set(doorX - 0.15, DOOR_Y, 0.14)
    this.group.add(leftHandle)

    const rightHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.25, 16),
      handleMat.clone()
    )
    rightHandle.position.set(doorX + 0.15, DOOR_Y, 0.14)
    this.group.add(rightHandle)

    // 门的可点击区域（用于射线检测）
    const doorHitbox = new THREE.Mesh(
      new THREE.PlaneGeometry(DOOR_WIDTH + 0.3, DOOR_HEIGHT + 0.3),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
    )
    doorHitbox.position.set(doorX, DOOR_Y, 0.2)
    doorHitbox.userData = { type: 'door' }
    this.group.add(doorHitbox)
    this.door = doorHitbox

    // ---------- 招牌 ----------
    const signY = HEIGHT - 0.8
    const signWidth = 4
    const signHeight = 1.0

    const signBg = new THREE.Mesh(
      new THREE.BoxGeometry(signWidth, signHeight, 0.15),
      new THREE.MeshStandardMaterial({
        color: 0xfaf4dc,
        roughness: 0.7,
        metalness: 0.0,
      })
    )
    signBg.position.set(0, signY, 0.1)
    this.group.add(signBg)

    // 招牌上下果冻砖装饰条
    const topGlassTrim = GlassBlocks.createBand({
      width: signWidth + 0.2,
      height: 0.18,
      blockSize: 0.12,
      depth: 0.15,
      colors: ['#e6d77a', '#d4c66a', '#c8b85a'],
    })
    topGlassTrim.position.set(0, signY + signHeight / 2 + 0.09, 0.18)
    this.group.add(topGlassTrim)

    const bottomGlassTrim = GlassBlocks.createBand({
      width: signWidth + 0.2,
      height: 0.18,
      blockSize: 0.12,
      depth: 0.15,
      colors: ['#9bb87a', '#a8c88a', '#c4d89c'],
    })
    bottomGlassTrim.position.set(0, signY - signHeight / 2 - 0.09, 0.18)
    this.group.add(bottomGlassTrim)

    // ---------- 屋顶 ----------
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(WIDTH + 0.4, 0.3, DEPTH + 0.3),
      new THREE.MeshStandardMaterial({
        color: ROOF_COLOR,
        roughness: 0.8,
      })
    )
    roof.position.y = HEIGHT + 0.15
    roof.position.z = -DEPTH / 2
    this.group.add(roof)

    // 屋顶前檐突出一点
    const eave = new THREE.Mesh(
      new THREE.BoxGeometry(WIDTH + 0.6, 0.12, 0.3),
      new THREE.MeshStandardMaterial({
        color: ROOF_COLOR,
        roughness: 0.8,
      })
    )
    eave.position.y = HEIGHT + 0.3
    eave.position.z = 0.05
    this.group.add(eave)

    // ---------- 踢脚线 ----------
    const baseboard = new THREE.Mesh(
      new THREE.BoxGeometry(WIDTH + 0.1, 0.15, DEPTH + 0.1),
      new THREE.MeshStandardMaterial({
        color: 0xd4c8a0,
        roughness: 0.9,
      })
    )
    baseboard.position.y = 0.075
    baseboard.position.z = -DEPTH / 2
    this.group.add(baseboard)
  }

  // 辅助：加边框小方块
  addFrame(x, y, z, w, h, d, mat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
    mesh.position.set(x, y, z)
    this.group.add(mesh)
  }

  getObject() {
    return this.group
  }
}
