import { formatTime } from './time'

const SIZE = 64

export const updateFaviconBadge = (remainingMs: number, accent: string) => {
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, SIZE, SIZE)
  ctx.fillStyle = accent
  ctx.beginPath()
  ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 4, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = 'rgba(255,255,255,0.85)'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(SIZE / 2, SIZE / 2 - 14)
  ctx.lineTo(SIZE / 2, SIZE / 2)
  ctx.lineTo(SIZE / 2 + 10, SIZE / 2 + 6)
  ctx.stroke()

  ctx.fillStyle = '#fff'
  ctx.font = 'bold 16px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'bottom'
  ctx.fillText(formatTime(remainingMs), SIZE / 2, SIZE - 6)

  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (link) {
    link.href = canvas.toDataURL('image/png')
  }
}
