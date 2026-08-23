/**
 * 详情面板 UI 控制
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

  isHidden() {
    return this.panel.classList.contains('hidden')
  }

  show(data) {
    this.titleEl.textContent = data.title
    this.descEl.textContent = data.description || '暂无描述'

    this.galleryEl.innerHTML = ''
    if (data.images && data.images.length > 0) {
      data.images.forEach((src) => {
        const img = document.createElement('img')
        img.src = src
        img.alt = data.title
        this.galleryEl.appendChild(img)
      })
    } else {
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
