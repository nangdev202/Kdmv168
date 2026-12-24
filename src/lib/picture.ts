/** Downloads the wheel as it currently stands, with its pointer and title. */
export function downloadWheelPicture(wheel: HTMLCanvasElement, rotation: number, title: string, fileName: string) {
  const size = wheel.width
  const top = title ? 110 : 40
  const canvas = document.createElement('canvas')
  canvas.width = size + 80
  canvas.height = size + top + 40
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff7ec'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#2b1b4d'
  if (title) {
    ctx.font = '700 44px "Kantumruy Pro Variable", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(title, canvas.width / 2, 56, size)
  }
  ctx.save()
  ctx.translate(canvas.width / 2, top + size / 2)
  ctx.rotate((rotation * Math.PI) / 180)
  ctx.drawImage(wheel, -size / 2, -size / 2)
  ctx.restore()
  ctx.beginPath()
  ctx.moveTo(canvas.width / 2 - 26, top - 8)
  ctx.lineTo(canvas.width / 2 + 26, top - 8)
  ctx.lineTo(canvas.width / 2, top + 62)
  ctx.fill()
  canvas.toBlob((blob) => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${fileName}.png`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  })
}
