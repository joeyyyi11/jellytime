import * as THREE from 'three'
import { SceneManager } from './scene/SceneManager.js'

// ========== 应用入口 ==========
const container = document.getElementById('canvas-container')
const loader = document.getElementById('loader')
const loaderBar = document.querySelector('.loader-bar-fill')
const hint = document.getElementById('hint')

// 进度模拟
let progress = 0
const progressInterval = setInterval(() => {
  progress += Math.random() * 15
  if (progress > 90) progress = 90
  loaderBar.style.width = progress + '%'
}, 200)

// 初始化场景
const sceneManager = new SceneManager(container)

// 启动
sceneManager.init().then(() => {
  clearInterval(progressInterval)
  loaderBar.style.width = '100%'

  // 淡出加载页
  setTimeout(() => {
    loader.classList.add('fade-out')
    hint.classList.remove('hidden')

    // 3秒后隐藏提示
    setTimeout(() => {
      hint.classList.add('hidden')
    }, 4000)
  }, 400)
})

// 窗口缩放
window.addEventListener('resize', () => {
  sceneManager.onResize()
})
