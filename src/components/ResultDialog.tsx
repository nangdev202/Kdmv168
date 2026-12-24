import { useEffect, useMemo, useRef } from 'react'
import { useI18n } from '../i18n'
import { useFx } from '../lib/fx'
import { PALETTES } from '../lib/store'

export default function ResultDialog({ title, label, eliminating, autoClose, onClose, onRemove }: {
  title: string
  label: string
  eliminating: boolean
  autoClose: number
  onClose: () => void
  /** Offered outside elimination mode, to drop just this winner. */
  onRemove?: () => void
}) {
  const { t } = useI18n()
  const { celebration } = useFx()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => ref.current?.showModal(), [])
  useEffect(() => {
    if (!autoClose) return
    const timer = setTimeout(() => ref.current?.close(), autoClose * 1000)
    return () => clearTimeout(timer)
  }, [autoClose])
  const pieces = useMemo(
    () => Array.from({ length: celebration === 'none' ? 0 : celebration === 'balloons' ? 18 : 70 }, (_, i) => ({
      left: `${Math.random() * 100}%`,
      background: PALETTES.Fiesta[i % PALETTES.Fiesta.length],
      animationDelay: `${Math.random() * 0.6}s`,
      animationDuration: `${(celebration === 'balloons' ? 3 : 1.8) + Math.random() * 1.6}s`,
    })),
    [celebration],
  )
  return (
    <dialog ref={ref} onClose={onClose} className="m-0 size-full max-h-none max-w-none bg-transparent backdrop:bg-night/70">
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        {pieces.map((style, i) => <span key={i} className={`confetti ${celebration}`} style={style} />)}
      </div>
      <div className="grid size-full place-items-center p-4">
        <div className="card result-pop relative w-full max-w-md bg-cream text-center text-ink dark:bg-night dark:text-cream">
          <p className="font-semibold opacity-60">{title || t.result.says}</p>
          <p className="my-4 font-display text-4xl font-extrabold break-words">{label}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button autoFocus className="btn btn-primary" onClick={() => ref.current?.close()}>
              {eliminating ? t.result.remove : t.result.ok}
            </button>
            {onRemove && <button className="btn" onClick={() => { onRemove(); ref.current?.close() }}>{t.result.drop}</button>}
          </div>
        </div>
      </div>
    </dialog>
  )
}
