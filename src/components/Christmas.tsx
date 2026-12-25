import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n'
import { greeting } from '../lib/season'

/** Snow drifting over the page. It never gets in the way of clicks. */
export function Snow() {
  const flakes = useMemo(
    () => Array.from({ length: 40 }, () => {
      const size = 4 + Math.random() * 6
      const seconds = 9 + Math.random() * 12
      return { left: `${Math.random() * 100}%`, width: size, height: size, opacity: 0.4 + Math.random() * 0.5, animationDuration: `${seconds}s`, animationDelay: `${-Math.random() * seconds}s` }
    }),
    [],
  )
  return (
    <div aria-hidden className="snow pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {flakes.map((style, i) => <span key={i} className="flake" style={style} />)}
    </div>
  )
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
