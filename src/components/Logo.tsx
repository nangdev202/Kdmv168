import { useI18n } from '../i18n'

/** Mark and wordmark. The wordmark takes the surrounding text colour. */
export default function Logo({ className }: { className?: string }) {
  const { t } = useI18n()
  return (
    <svg viewBox="0 0 224 64" className={className} role="img" aria-label={t.appName}>
      <path d="M32 32 L32.00 0.00 A32 32 0 0 1 59.71 16.00Z" fill="#ff6b4a"/>
      <path d="M32 32 L59.71 16.00 A32 32 0 0 1 59.71 48.00Z" fill="#ffc43d"/>
      <path d="M32 32 L59.71 48.00 A32 32 0 0 1 32.00 64.00Z" fill="#22b8a7"/>
      <path d="M32 32 L32.00 64.00 A32 32 0 0 1 4.29 48.00Z" fill="#3a8dde"/>
      <path d="M32 32 L4.29 48.00 A32 32 0 0 1 4.29 16.00Z" fill="#6c4cd1"/>
      <path d="M32 32 L4.29 16.00 A32 32 0 0 1 32.00 0.00Z" fill="#ff8fb1"/>
      <path d="M32 8 44.02 19.98A17 17 0 1 1 19.98 19.98Z" fill="#2b1b4d"/>
      <path d="M24 41V23h5l7 10.600V23h4v18h-5l-7-10.600V41Z" fill="#fff7ec"/>
      <text x="78" y="44" fontSize="40" fontWeight="800" fontFamily="'Kantumruy Pro Variable', sans-serif" fill="currentColor">{t.appName}</text>
    </svg>
  )
}
