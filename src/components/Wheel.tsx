import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n'
import { slices, truncate, type Entry } from '../lib/wheel'

interface Props { entries: Entry[]; colors: string[]; fills?: Record<string, string>; rotation: number; label: string; scale: number; mystery?: boolean }

const SIZE = 800

function textColor(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? '#2b1b4d' : '#ffffff'
}

export default function Wheel({ entries, colors, fills, rotation, label: ariaLabel, scale, mystery }: Props) {
  const { lang } = useI18n()
  const ref = useRef<HTMLCanvasElement>(null)

  // Canvas text doesn't redraw itself when a web font arrives.
  const [fontsLoaded, setFontsLoaded] = useState(0)
  useEffect(() => {
    const redraw = () => setFontsLoaded((n) => n + 1)
    document.fonts.addEventListener('loadingdone', redraw)
    return () => document.fonts.removeEventListener('loadingdone', redraw)
  }, [])

  useEffect(() => {
    const ctx = ref.current?.getContext('2d')
    if (!ctx) return
    const c = SIZE / 2
    const radius = c - 14
    const rad = (deg: number) => ((deg - 90) * Math.PI) / 180
    ctx.clearRect(0, 0, SIZE, SIZE)
    const parts = slices(entries)
    parts.forEach(({ start, end }, i) => {
      // Avoid the first and last slice sharing a colour.
      const wrap = i === parts.length - 1 && i % colors.length === 0 && i > 0
      const fill = (mystery ? undefined : fills?.[entries[i].label]) ?? colors[(wrap ? 1 : i) % colors.length]
      ctx.beginPath()
      ctx.moveTo(c, c)
      ctx.arc(c, c, radius, rad(start), rad(end))
      ctx.fillStyle = fill
      ctx.fill()
      const span = end - start
      if (span < 2.5) return
      ctx.save()
      ctx.translate(c, c)
      ctx.rotate(rad(start + span / 2))
      ctx.fillStyle = textColor(fill)
      const size = Math.max(14, Math.min(44, span * 2.8)) * scale
      ctx.font = `700 ${size}px ${lang === 'km' ? '' : '"DM Sans Variable", '}"Kantumruy Pro Variable", sans-serif`
      ctx.textAlign = 'right'
      ctx.textBaseline = 'middle'
      const label = mystery ? '?' : entries[i].label
      ctx.fillText(truncate(label, 22), radius - 26, 0, radius - 130)
      ctx.restore()
    })
    ctx.beginPath()
    ctx.arc(c, c, radius + 5, 0, Math.PI * 2)
    ctx.lineWidth = 12
    ctx.strokeStyle = '#2b1b4d'
    ctx.stroke()
  }, [entries, colors, fills, fontsLoaded, lang, scale, mystery])

  return (
    <canvas ref={ref} width={SIZE} height={SIZE} className="size-full rounded-full"
      style={{ transform: `rotate(${rotation}deg)` }} role="img" aria-label={ariaLabel} />
  )
}
