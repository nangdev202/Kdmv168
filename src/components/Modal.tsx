import { useEffect, useRef, type ReactNode } from 'react'
import { useI18n } from '../i18n'

export default function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => ref.current?.showModal(), [])
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} className="card m-auto max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100vw-2rem))] overflow-y-auto bg-cream text-ink backdrop:bg-night/70 dark:bg-night dark:text-cream">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{title}</h2>
        <button type="button" className="btn" onClick={() => ref.current?.close()}>{t.qr.close}</button>
      </div>
      {children}
    </dialog>
  )
}
