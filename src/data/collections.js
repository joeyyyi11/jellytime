/**
 * 旅行影像数据配置
 * 店内空间：宽 10（x: -5~5），深 8（z: 0~-8），高 4
 * rotation.y: 0=面向+z（后墙展柜）, PI/2=面向+x（左墙展柜）, -PI/2=面向-x（右墙展柜）
 */

export const collections = [
  {
    id: 'summer-2024',
    title: '夏日 · 海边',
    period: '2024.07',
    position: { x: -2.2, y: 1.5, z: -7.7 },
    rotation: { y: 0 },
    images: [],
    video: null,
    description: '七月的海风带着咸咸的味道，赤脚踩在温暖的沙滩上，看日落把整片天空染成橘色。',
  },
  {
    id: 'kyoto-2023',
    title: '京都 · 秋',
    period: '2023.11',
    position: { x: 2.2, y: 1.5, z: -7.7 },
    rotation: { y: 0 },
    images: [],
    video: null,
    description: '枫叶红了的季节，走在铺满落叶的参道上，古老的寺院安静得只剩风声。',
  },
  {
    id: 'mountain-2024',
    title: '山野 · 春',
    period: '2024.04',
    position: { x: -4.8, y: 1.5, z: -5 },
    rotation: { y: Math.PI / 2 },
    images: [],
    video: null,
    description: '山间的晨雾还没散去，沿着溪水走，满眼都是新绿。',
  },
  {
    id: 'city-2024',
    title: '城市 · 夜',
    period: '2024.10',
    position: { x: 4.8, y: 1.5, z: -5 },
    rotation: { y: -Math.PI / 2 },
    images: [],
    video: null,
    description: '霓虹倒映在雨后的路面上，城市在深夜换了一副面孔。',
  },
  {
    id: 'desert-2023',
    title: '沙漠 · 黄昏',
    period: '2023.09',
    position: { x: -4.8, y: 1.5, z: -2 },
    rotation: { y: Math.PI / 2 },
    images: [],
    video: null,
    description: '沙丘的线条在落日下变成金色，风把脚印慢慢抹平。',
  },
  {
    id: 'island-2025',
    title: '海岛 · 晴',
    period: '2025.02',
    position: { x: 4.8, y: 1.5, z: -2 },
    rotation: { y: -Math.PI / 2 },
    images: [],
    video: null,
    description: '海水从浅蓝渐变到深蓝，船开过的白色浪花像一条丝带。',
  },
]
