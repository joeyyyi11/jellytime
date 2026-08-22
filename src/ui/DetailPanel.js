/**
 * 详情面板 UI 控制
 * 展柜被点击时，从右侧滑出展示旅行详情
 */
export class DetailPanel {
  constructor() {
    this.panel = document.getElementById('detail-panel')
    this.titleEl = document.getElementById('detail-title')
    this.descEl = document.getElementById('detail-desc')
    this.galleryEl = document.getElementById('detail-gallery')
    this.closeBtn = document.getElementById('detail-close')

    this._onClose = null

    this.closeBtn.addEventListener('click', () => {
      this.hide()
      if (this._onClose) {
        this._onClose()
        this._onClose = null
      }
    })
  }

  show(data) {
    this.titleEl.textContent = data.title
    this.descEl.textContent = data.description || '暂无描述'

    // 画廊
    this.galleryEl.innerHTML = ''
    if (data.images && data.images.length > 0) {
      data.images.forEach((src) => {
        const img = document.createElement('img')
        img.src = src
        img.alt = data.title
        this.galleryEl.appendChild(img)
      })
    } else {
      // 占位文字
      this.galleryEl.innerHTML = '<span>影像资料待添加</span>'
    }

    this.panel.classList.remove('hidden')
  }

  hide() {
    this.panel.classList.add('hidden')
  }

  onClose(callback) {
    this._onClose = callback
  }
}
