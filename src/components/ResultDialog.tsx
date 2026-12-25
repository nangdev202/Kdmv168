import { useEffect, useMemo, useRef } from 'react'
import { useI18n } from '../i18n'
import { sfx, useFx } from '../lib/fx'
import { useChristmas } from '../lib/season'
import { PALETTES } from '../lib/store'

export default function ResultDialog({ title, label, eliminating, autoClose, hidden, onReveal, onClose, onRemove }: {
  title: string
  label: string
  eliminating: boolean
  autoClose: number
  hidden?: boolean
  onReveal?: () => void
  onClose: () => void
  /** Offered outside elimination mode, to drop just this winner. */
  onRemove?: () => void
}) {
  const { t } = useI18n()
  const { celebration } = useFx()
  const palette = useChristmas() ? PALETTES.Christmas : PALETTES.Fiesta
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => ref.current?.showModal(), [])
  // Delayed so the win sound is heard first, and cancelled if the popup is already gone.
  useEffect(() => {
    const timer = setTimeout(sfx.cheer, 300)
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => {
    if (!autoClose || hidden) return
    const timer = setTimeout(() => ref.current?.close(), autoClose * 1000)
    return () => clearTimeout(timer)
  }, [autoClose, hidden])
  const pieces = useMemo(
    () => Array.from({ length: celebration === 'none' ? 0 : celebration === 'balloons' ? 18 : 70 }, (_, i) => ({
      left: `${Math.random() * 100}%`,
      background: palette[i % palette.length],
      animationDelay: `${Math.random() * 0.6}s`,
      animationDuration: `${(celebration === 'balloons' ? 3 : 1.8) + Math.random() * 1.6}s`,
    })),
    [celebration, palette],
  )
  return (
    <dialog ref={ref} onClose={onClose} className="m-0 size-full max-h-none max-w-none bg-transparent backdrop:bg-night/70">
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        {pieces.map((style, i) => <span key={i} className={`confetti ${celebration}`} style={style} />)}
      </div>
      <div className="grid size-full place-items-center p-4">
        <div className="card result-pop relative max-h-full w-full max-w-3xl overflow-auto py-8 bg-cream text-center text-ink dark:bg-night dark:text-cream">
          <p className="text-xl font-semibold opacity-80 sm:text-2xl">{title || t.result.says}</p>
          <p className={`winner my-6 font-display leading-[1.3] font-extrabold break-words ${!hidden && label.length > 18 ? 'text-5xl sm:text-6xl' : 'text-7xl sm:text-9xl'}`}>{hidden ? '?' : label}</p>
          <div className="flex flex-wrap justify-center gap-2">
            {hidden && <button key="reveal" autoFocus className="btn btn-primary" onClick={onReveal}>{t.result.reveal}</button>}
            <button autoFocus={!hidden} className={`btn ${hidden ? '' : 'btn-primary'}`} onClick={() => ref.current?.close()}>
              {eliminating ? t.result.remove : t.result.ok}
            </button>
            {onRemove && <button className="btn" onClick={() => { onRemove(); ref.current?.close() }}>{t.result.drop}</button>}
          </div>
        </div>
      </div>
    </dialog>
  )
}
