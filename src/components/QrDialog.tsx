import { useEffect, useRef } from 'react'
import { useI18n } from '../i18n'

export default function QrDialog({ image, onClose }: { image: string; onClose: () => void }) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => ref.current?.showModal(), [])
  return (
    <dialog ref={ref} onClose={onClose} className="card m-auto max-h-full w-[min(24rem,calc(100vw-2rem))] text-center text-ink backdrop:bg-night/70 dark:text-cream">
      <h2 className="text-xl font-bold">{t.qr.title}</h2>
      <p className="mt-1 text-base opacity-80">{t.qr.hint}</p>
      <img src={image} alt={t.qr.title} className="mx-auto my-4 w-full max-w-72 rounded-2xl" />
      <div className="flex flex-wrap justify-center gap-2">
        <a className="btn" href={image} download="nissay-qr.png">{t.qr.save}</a>
        <button type="button" autoFocus className="btn btn-primary" onClick={() => ref.current?.close()}>{t.qr.close}</button>
      </div>
    </dialog>
  )
}
