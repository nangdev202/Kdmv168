/** The round button in the middle of a wheel. */
export default function SpinButton({ label, disabled, onClick }: { label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className="absolute top-1/2 left-1/2 size-24 -translate-1/2 cursor-pointer rounded-full border-8 border-ink bg-cream font-display text-xl font-extrabold text-ink shadow-xl transition hover:scale-105 disabled:cursor-default disabled:hover:scale-100 sm:size-28">
      {label}
    </button>
  )
}
