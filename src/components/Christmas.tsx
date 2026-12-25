import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n'
import { greeting } from '../lib/season'
import { fitCanvas } from './Scenery'

/** Snow falling at three depths, stirred by a gentle wind. It never gets in the way of clicks. */
export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let ctx = fitCanvas(canvas)
    if (!ctx) return

    // Two soft-edged flakes drawn once and reused: white for the night sky, blue-grey for the pale one.
    const [white, grey] = ['255,255,255', '125,160,195'].map((rgb) => {
      const flake = document.createElement('canvas')
      flake.width = flake.height = 32
      const brush = flake.getContext('2d')!
      const g = brush.createRadialGradient(16, 16, 0, 16, 16, 16)
      g.addColorStop(0, `rgba(${rgb},1)`)
      g.addColorStop(0.45, `rgba(${rgb},.8)`)
      g.addColorStop(1, `rgba(${rgb},0)`)
      brush.fillStyle = g
      brush.fillRect(0, 0, 32, 32)
      return flake
    })

    const flakes = Array.from({ length: Math.min(320, Math.round(innerWidth / 4.5)) }, (_, i) => {
      // Most are small and far away; a few drift close by, large, faint and out of focus.
      const near = i % 25 === 0
      const depth = Math.random()
      return {
        x: Math.random(), y: Math.random(), phase: Math.random() * 7,
        size: near ? 14 + Math.random() * 12 : 2 + depth * depth * 7,
        speed: near ? 90 + Math.random() * 40 : 18 + depth * 55,
        alpha: near ? 0.3 : 0.45 + depth * 0.5,
      }
    })

    let frame = 0
    let last = performance.now()
    const fall = (now: number) => {
      const passed = Math.min(now - last, 50) / 1000
      last = now
      ctx!.clearRect(0, 0, innerWidth, innerHeight)
      const sprite = document.documentElement.classList.contains('dark') ? white : grey
      const wind = Math.sin(now / 7000) * 22
      for (const flake of flakes) {
        flake.y += (flake.speed * passed) / innerHeight
        flake.x += ((wind + Math.sin(now / 900 + flake.phase) * 14) * (flake.size / 8) * passed) / innerWidth
        if (flake.y > 1.03) flake.y = -0.03
        flake.x = (flake.x + 1) % 1
        ctx!.globalAlpha = flake.alpha
        ctx!.drawImage(sprite, flake.x * innerWidth, flake.y * innerHeight, flake.size, flake.size)
      }
      frame = requestAnimationFrame(fall)
    }
    frame = requestAnimationFrame(fall)
    const resize = () => { ctx = fitCanvas(canvas) }
    addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('resize', resize)
    }
  }, [])
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-20 size-full" />
}

/** The greeting under the header, with a way to the holiday wheels. */
export function HolidayBanner() {
  const { t } = useI18n()
  const { kind, days } = greeting()
  return (
    <div className="holiday-banner">
      <span className="truncate">🎄 {t.xmas.greeting[kind](days)}</span>
      <Link to="/christmas" className="shrink-0 underline underline-offset-4">{t.xmas.cta}</Link>
    </div>
  )
}
