import { createPortal } from 'react-dom'
import { useI18n } from '../i18n'

/** Full-screen wait screen: the app’s mark inside a turning ring. */
export default function Loader() {
  const { t } = useI18n()
  return createPortal(
    <div role="status" className="loader fixed inset-0 z-50 grid place-content-center justify-items-center gap-6 bg-cream/90 backdrop-blur-sm dark:bg-night/90">
      <div className="relative grid size-56 place-items-center sm:size-72">
        <div aria-hidden className="loader-ring absolute inset-0 rounded-full" />
        <img src="/favicon.svg" alt="" className="loader-mark size-28 sm:size-36" />
      </div>
      <p className="font-display text-2xl font-bold sm:text-3xl">{t.data.loading}</p>
    </div>,
    document.body,
  )
}
