/**
 * 旅行影像数据配置
 * 每个展柜对应一段旅行记忆
 * 新增展柜只需在 collections 数组里加一项
 */

export const collections = [
  {
    id: 'summer-2024',
    title: '夏日 · 海边',
    period: '2024.07',
    position: { x: -3, y: 1.5, z: -4.5 }, // 展柜在场景中的位置
    rotation: { y: 0 }, // 展柜朝向
    images: [
      // 'images/summer-2024-01.jpg',
      // 'images/summer-2024-02.jpg',
    ],
    video: null,
    description: '七月的海风带着咸咸的味道，赤脚踩在温暖的沙滩上，看日落把整片天空染成橘色。',
  },
  {
    id: 'kyoto-2023',
    title: '京都 · 秋',
    period: '2023.11',
    position: { x: 3, y: 1.5, z: -4.5 },
    rotation: { y: 0 },
    images: [],
    video: null,
    description: '枫叶红了的季节，走在铺满落叶的参道上，古老的寺院安静得只剩风声。',
  },
  {
    id: 'placeholder-1',
    title: '待添加 · 展柜 C',
    period: '',
    position: { x: -4.5, y: 1.5, z: -1 },
    rotation: { y: Math.PI / 2 },
    images: [],
    video: null,
    description: '这里会有新的故事。',
  },
  {
    id: 'placeholder-2',
    title: '待添加 · 展柜 D',
    period: '',
    position: { x: 4.5, y: 1.5, z: -1 },
    rotation: { y: -Math.PI / 2 },
    images: [],
    video: null,
    description: '下一段旅行，等你来填满。',
  },
  {
    id: 'placeholder-3',
    title: '待添加 · 展柜 E',
    period: '',
    position: { x: -2, y: 1.5, z: 2.5 },
    rotation: { y: Math.PI },
    images: [],
    video: null,
    description: '',
  },
  {
    id: 'placeholder-4',
    title: '待添加 · 展柜 F',
    period: '',
    position: { x: 2, y: 1.5, z: 2.5 },
    rotation: { y: Math.PI },
    images: [],
    video: null,
    description: '',
  },
]
