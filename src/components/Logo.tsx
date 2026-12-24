/** Kdmv mark and wordmark. The wordmark takes the surrounding text colour. */
export default function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 224 64" className={className} role="img" aria-label="Kdmv">
      <rect width="64" height="64" rx="16" fill="#2b1b4d"/>
      <rect x="13" y="12" width="10" height="40" rx="5" fill="#fff7ec"/>
      <path d="M27 32 37.8 11.7A23 23 0 0 1 49.9 29.6Z" fill="#ff6b4a"/>
      <path d="M27 32 49.9 34.4A23 23 0 0 1 37.8 52.3Z" fill="#22b8a7"/>
      <circle cx="28" cy="32" r="4.5" fill="#ffc43d"/>
      <path d="M80 14V50M102 14 80 36M88 29l16 21M136 14V50M136 38a11 12 0 1 0-22 0a11 12 0 1 0 22 0M150 50V27M150 36c0-13 17-13 17 0v14M167 36c0-13 17-13 17 0v14M196 27l11 23 11-23" stroke="currentColor" fill="none" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
