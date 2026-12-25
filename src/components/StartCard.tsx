import type { ReactNode } from 'react'

/** Fills a result area that has nothing to show yet with the tool's main action. */
export default function StartCard({ label, disabled, onClick, children, className = '' }: { label: string; disabled: boolean; onClick: () => void; children?: ReactNode; className?: string }) {
  return (
    <div className={`card flex min-h-64 flex-col items-center justify-center gap-4 self-start text-center ${className}`}>
      {children && <p className="opacity-80">{children}</p>}
      <button type="button" className="btn btn-primary btn-lg" disabled={disabled} onClick={onClick}>{label}</button>
    </div>
  )
}
