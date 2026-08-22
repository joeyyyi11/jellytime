import * as THREE from 'three'

/**
 * 果冻玻璃砖组件
 * 用于在建筑局部点缀半透明的糖果质感玻璃
 */
export class GlassBlocks {
  /**
   * 创建果冻砖装饰带
   * @param {Object} opts
   * @param {number} opts.width - 装饰带总宽
   * @param {number} opts.height - 装饰带总高
   * @param {number} opts.blockSize - 单块砖尺寸
   * @param {number} opts.depth - 砖厚度
   * @param {string[]} opts.colors - 果冻砖颜色数组
   * @returns {THREE.Group}
   */
  static createBand(opts = {}) {
    const {
      width = 2,
      height = 0.4,
      blockSize = 0.15,
      depth = 0.1,
      colors = ['#9bb87a', '#e6d77a', '#c4d89c', '#d4c66a', '#a8c88a'],
    } = opts

    const group = new THREE.Group()
    const cols = Math.floor(width / blockSize)
    const rows = Math.floor(height / blockSize)
    const actualWidth = cols * blockSize
    const actualHeight = rows * blockSize
    const offsetX = -actualWidth / 2 + blockSize / 2
    const offsetY = actualHeight / 2 - blockSize / 2

    // 果冻砖材质（物理材质实现透射效果）
    const materials = colors.map(
      (color) =>
        new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(color),
          transmission: 0.85,
          roughness: 0.15,
          metalness: 0.0,
          thickness: depth * 1.5,
          ior: 1.45,
          transparent: true,
          opacity: 0.9,
          clearcoat: 0.8,
          clearcoatRoughness: 0.2,
          attenuationDistance: 0.5,
          attenuationColor: new THREE.Color(color).multiplyScalar(0.8),
        })
    )

    const geometry = new THREE.BoxGeometry(blockSize * 0.92, blockSize * 0.92, depth)

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const mat = materials[Math.floor(Math.random() * materials.length)].clone()
        const block = new THREE.Mesh(geometry, mat)
        block.position.set(
          offsetX + col * blockSize,
          offsetY - row * blockSize,
          depth / 2
        )
        group.add(block)
      }
    }

    // 白色勾缝（细线条分隔）
    const mortarMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.6,
    })

    // 横向勾缝
    for (let r = 0; r <= rows; r++) {
      const mortar = new THREE.Mesh(
        new THREE.BoxGeometry(actualWidth + blockSize * 0.1, blockSize * 0.08, depth * 0.8),
        mortarMat
      )
      mortar.position.set(0, offsetY + blockSize / 2 - r * blockSize, depth / 2)
      group.add(mortar)
    }

    // 竖向勾缝
    for (let c = 0; c <= cols; c++) {
      const mortar = new THREE.Mesh(
        new THREE.BoxGeometry(blockSize * 0.08, actualHeight + blockSize * 0.1, depth * 0.8),
        mortarMat
      )
      mortar.position.set(offsetX - blockSize / 2 + c * blockSize, 0, depth / 2)
      group.add(mortar)
    }

    return group
  }
}
