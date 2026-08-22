import * as THREE from 'three'

/**
 * 店内场景
 * 四面墙 + 地板 + 天花板 + 展柜
 */
export class ShopInterior {
  constructor() {
    this.group = new THREE.Group()
    this.displayCases = []
    this.build()
  }

  build() {
    const W = 10    // 室内宽
    const D = 8     // 室内深
    const H = 4     // 室内高

    const WALL_COLOR = 0xf5efe0
    const FLOOR_COLOR = 0xd4c8a0
    const CEILING_COLOR = 0xfaf4dc

    // ========== 地板 ==========
    const floorMat = new THREE.MeshStandardMaterial({
      color: FLOOR_COLOR,
      roughness: 0.9,
    })
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(W, D),
      floorMat
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.y = 0
    floor.position.z = D / 2 - 1  // 让室内中心在 z=3 左右
    this.group.add(floor)

    // ========== 天花板 ==========
    const ceilingMat = new THREE.MeshStandardMaterial({
      color: CEILING_COLOR,
      roughness: 0.95,
    })
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(W, D),
      ceilingMat
    )
    ceiling.rotation.x = Math.PI / 2
    ceiling.position.y = H
    ceiling.position.z = D / 2 - 1
    this.group.add(ceiling)

    // ========== 后墙（z 最小的墙，正面墙） ==========
    // 注意：相机从店门外（z正方向）推进来，所以后墙在 z = 3 - D/2 = -1 的位置
    const backWallZ = (D / 2 - 1) - D  // = -5？不对，重新算
    // floor.position.z = D/2 - 1 = 3  （当 D=8 时，3）
    // 后墙应该在 floor 的远端，即 z = floor.position.z - D/2 = 3 - 4 = -1
    const backWallZPos = (D / 2 - 1) - D / 2 - 1  // 让室内从前门到后墙
    // 简化：室内空间从 z=0（前门）到 z=-7（后墙）
    // 地板中心在 z=-3.5，宽 8

    const interiorCenterZ = -3.5

    // 重新放地板
    floor.position.z = interiorCenterZ
    ceiling.position.z = interiorCenterZ

    // 后墙
    const wallMat = new THREE.MeshStandardMaterial({
      color: WALL_COLOR,
      roughness: 0.9,
      side: THREE.DoubleSide,
    })

    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(W, H),
      wallMat
    )
    backWall.position.set(0, H / 2, interiorCenterZ - D / 2)
    this.group.add(backWall)

    // 左墙
    const leftWall = new THREE.Mesh(
      new THREE.PlaneGeometry(D, H),
      wallMat
    )
    leftWall.rotation.y = Math.PI / 2
    leftWall.position.set(-W / 2, H / 2, interiorCenterZ)
    this.group.add(leftWall)

    // 右墙
    const rightWall = new THREE.Mesh(
      new THREE.PlaneGeometry(D, H),
      wallMat
    )
    rightWall.rotation.y = -Math.PI / 2
    rightWall.position.set(W / 2, H / 2, interiorCenterZ)
    this.group.add(rightWall)

    // 前侧（门洞位置）不建墙，留空让相机推进来
    // 但可以加一个门楣
    const lintel = new THREE.Mesh(
      new THREE.BoxGeometry(2, 0.3, 0.3),
      new THREE.MeshStandardMaterial({ color: 0xd4c8a0, roughness: 0.8 })
    )
    lintel.position.set(3.2, H - 0.15, interiorCenterZ + D / 2 - 0.15)
    this.group.add(lintel)

    // ========== 环境灯光（室内） ==========
    // 顶灯
    const ceilingLight = new THREE.PointLight(0xfff4d4, 0.8, 10)
    ceilingLight.position.set(0, H - 0.3, interiorCenterZ)
    this.group.add(ceilingLight)

    // 辅助光源
    const fillLight = new THREE.PointLight(0xd4e4c0, 0.4, 8)
    fillLight.position.set(0, H - 0.5, interiorCenterZ - 2)
    this.group.add(fillLight)

    // ========== 踢脚线 ==========
    const baseMat = new THREE.MeshStandardMaterial({ color: 0xd4c8a0, roughness: 0.8 })
    // 后墙踢脚线
    const backBase = new THREE.Mesh(new THREE.BoxGeometry(W, 0.1, 0.05), baseMat)
    backBase.position.set(0, 0.05, interiorCenterZ - D / 2 + 0.025)
    this.group.add(backBase)
    // 左墙踢脚线
    const leftBase = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, D), baseMat)
    leftBase.position.set(-W / 2 + 0.025, 0.05, interiorCenterZ)
    this.group.add(leftBase)
    // 右墙踢脚线
    const rightBase = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, D), baseMat)
    rightBase.position.set(W / 2 - 0.025, 0.05, interiorCenterZ)
    this.group.add(rightBase)

    this.centerZ = interiorCenterZ
    this.depth = D
    this.width = W
    this.height = H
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
