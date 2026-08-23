import * as THREE from 'three'

/**
 * 店内场景
 * 房间从 z=0（前墙/门洞位置）延伸到 z=-8（后墙）
 * 宽 10，高 4，深 8
 */
export class ShopInterior {
  constructor() {
    this.group = new THREE.Group()
    this.displayCases = []
    this.build()
  }

  build() {
    const W = 10
    const D = 8
    const H = 4

    const WALL_COLOR = 0xf2ead4
    const FLOOR_COLOR = 0xd8cca0
    const CEIL_COLOR = 0xfaf5e8
    const TRIM_COLOR = 0xc8bc8a

    const wallMat = new THREE.MeshStandardMaterial({
      color: WALL_COLOR,
      roughness: 0.92,
      side: THREE.DoubleSide,
    })

    // ========== 地板 ==========
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(W, D),
      new THREE.MeshStandardMaterial({
        color: FLOOR_COLOR,
        roughness: 0.85,
      })
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.set(0, 0.01, -D / 2)
    floor.receiveShadow = true
    this.group.add(floor)

    // 地板木条纹理（细线）
    const lineMat = new THREE.MeshBasicMaterial({
      color: 0xc8bc8a,
      transparent: true,
      opacity: 0.3,
    })
    for (let i = 1; i < 8; i++) {
      const line = new THREE.Mesh(
        new THREE.PlaneGeometry(W, 0.02),
        lineMat
      )
      line.rotation.x = -Math.PI / 2
      line.position.set(0, 0.02, -i)
      this.group.add(line)
    }

    // ========== 天花板 ==========
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(W, D),
      new THREE.MeshStandardMaterial({
        color: CEIL_COLOR,
        roughness: 0.95,
        side: THREE.DoubleSide,
      })
    )
    ceiling.rotation.x = Math.PI / 2
    ceiling.position.set(0, H, -D / 2)
    this.group.add(ceiling)

    // ========== 后墙（z = -8） ==========
    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(W, H),
      wallMat
    )
    backWall.position.set(0, H / 2, -D)
    backWall.receiveShadow = true
    this.group.add(backWall)

    // ========== 左墙（x = -5） ==========
    const leftWall = new THREE.Mesh(
      new THREE.PlaneGeometry(D, H),
      wallMat
    )
    leftWall.rotation.y = Math.PI / 2
    leftWall.position.set(-W / 2, H / 2, -D / 2)
    leftWall.receiveShadow = true
    this.group.add(leftWall)

    // ========== 右墙（x = 5） ==========
    const rightWall = new THREE.Mesh(
      new THREE.PlaneGeometry(D, H),
      wallMat
    )
    rightWall.rotation.y = -Math.PI / 2
    rightWall.position.set(W / 2, H / 2, -D / 2)
    rightWall.receiveShadow = true
    this.group.add(rightWall)

    // ========== 前墙两侧（门洞上方及左右） ==========
    // Building.js 的墙体已经在 z=0 挖了门洞，这里补门洞上方和两侧的室内面
    // 门洞参数（与 Building.js 保持一致）
    const DOOR_X = -2.5
    const DOOR_W = 1.8
    const DOOR_TOTAL_H = 3.1

    // 门洞上方墙面
    const aboveDoor = new THREE.Mesh(
      new THREE.PlaneGeometry(DOOR_W, H - DOOR_TOTAL_H),
      wallMat
    )
    aboveDoor.position.set(DOOR_X, DOOR_TOTAL_H + (H - DOOR_TOTAL_H) / 2, -0.05)
    this.group.add(aboveDoor)

    // 门洞左侧墙面（从建筑左边到门边）
    const leftOfDoor = new THREE.Mesh(
      new THREE.PlaneGeometry(DOOR_X - DOOR_W / 2 - (-W / 2), H),
      wallMat
    )
    leftOfDoor.position.set(
      (-W / 2 + DOOR_X - DOOR_W / 2) / 2,
      H / 2, -0.05
    )
    this.group.add(leftOfDoor)

    // 门洞右侧到窗边的墙面
    const WIN_X = 2.3
    const WIN_W = 4.0
    const betweenDoorWin = new THREE.Mesh(
      new THREE.PlaneGeometry(WIN_X - WIN_W / 2 - (DOOR_X + DOOR_W / 2), H),
      wallMat
    )
    betweenDoorWin.position.set(
      (DOOR_X + DOOR_W / 2 + WIN_X - WIN_W / 2) / 2,
      H / 2, -0.05
    )
    this.group.add(betweenDoorWin)

    // 窗户右侧墙面
    const rightOfWin = new THREE.Mesh(
      new THREE.PlaneGeometry(W / 2 - (WIN_X + WIN_W / 2), H),
      wallMat
    )
    rightOfWin.position.set(
      (WIN_X + WIN_W / 2 + W / 2) / 2,
      H / 2, -0.05
    )
    this.group.add(rightOfWin)

    // 窗户上方墙面
    const WIN_TOP = 2.95
    const aboveWin = new THREE.Mesh(
      new THREE.PlaneGeometry(WIN_W, H - WIN_TOP),
      wallMat
    )
    aboveWin.position.set(WIN_X, WIN_TOP + (H - WIN_TOP) / 2, -0.05)
    this.group.add(aboveWin)

    // ========== 踢脚线 ==========
    const baseMat = new THREE.MeshStandardMaterial({
      color: TRIM_COLOR,
      roughness: 0.8,
    })
    // 后墙
    this._addBox(W, 0.1, 0.05, 0, 0.05, -D + 0.025, baseMat)
    // 左墙
    this._addBox(0.05, 0.1, D, -W / 2 + 0.025, 0.05, -D / 2, baseMat)
    // 右墙
    this._addBox(0.05, 0.1, D, W / 2 - 0.025, 0.05, -D / 2, baseMat)

    // ========== 室内灯光 ==========
    // 主顶灯（暖色）
    const mainLight = new THREE.PointLight(0xfff0d0, 1.2, 12, 1.5)
    mainLight.position.set(0, H - 0.4, -3)
    mainLight.castShadow = true
    this.group.add(mainLight)

    // 后墙辅光
    const backLight = new THREE.PointLight(0xe8f0d8, 0.5, 8, 2)
    backLight.position.set(0, H - 0.8, -6)
    this.group.add(backLight)

    // 门口补光
    const doorLight = new THREE.PointLight(0xfff5e0, 0.4, 4, 2)
    doorLight.position.set(-2.5, 2.5, -0.5)
    this.group.add(doorLight)

    // ========== 中央地毯 ==========
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(4, 3),
      new THREE.MeshStandardMaterial({
        color: 0xc8a878,
        roughness: 0.95,
      })
    )
    rug.rotation.x = -Math.PI / 2
    rug.position.set(0, 0.02, -3.5)
    rug.receiveShadow = true
    this.group.add(rug)

    // 地毯边
    const rugBorderMat = new THREE.MeshStandardMaterial({
      color: 0xa08858,
      roughness: 0.9,
    })
    this._addBox(4.2, 0.02, 0.08, 0, 0.03, -2.0, rugBorderMat)
    this._addBox(4.2, 0.02, 0.08, 0, 0.03, -5.0, rugBorderMat)
    this._addBox(0.08, 0.02, 3.0, -2.1, 0.03, -3.5, rugBorderMat)
    this._addBox(0.08, 0.02, 3.0, 2.1, 0.03, -3.5, rugBorderMat)

    // ========== 前台/柜台（进门右侧） ==========
    const counterMat = new THREE.MeshStandardMaterial({
      color: 0xd4c498,
      roughness: 0.7,
    })
    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.9, 0.6),
      counterMat
    )
    counter.position.set(3.5, 0.45, -1.2)
    counter.castShadow = true
    counter.receiveShadow = true
    this.group.add(counter)

    // 柜台面
    const counterTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.05, 0.65),
      new THREE.MeshStandardMaterial({
        color: 0xb8a878,
        roughness: 0.5,
        metalness: 0.1,
      })
    )
    counterTop.position.set(3.5, 0.92, -1.2)
    this.group.add(counterTop)

    // 收银机（小方块）
    const register = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 0.25, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x5a6b4a, roughness: 0.5 })
    )
    register.position.set(3.2, 1.07, -1.2)
    this.group.add(register)

    this.centerZ = -D / 2
    this.depth = D
    this.width = W
    this.height = H
  }

  _addBox(w, h, d, x, y, z, mat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
    mesh.position.set(x, y, z)
    mesh.castShadow = true
    mesh.receiveShadow = true
    this.group.add(mesh)
    return mesh
  }

  addDisplayCase(displayCase) {
    this.displayCases.push(displayCase)
    this.group.add(displayCase.getObject())
  }

  getObject() {
    return this.group
  }

  getAllHitboxes() {
    return this.displayCases.map((dc) => dc.getHitbox())
  }
}
