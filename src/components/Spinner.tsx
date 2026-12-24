/** A spinning ring in the current text colour. Give it a label when nothing else says what's happening. */
export default function Spinner({ className = 'size-4', label }: { className?: string; label?: string }) {
  return (
    <span role={label ? 'status' : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      className={`inline-block shrink-0 animate-spin rounded-full border-[0.18em] border-current border-r-transparent motion-reduce:[animation-duration:2s] ${className}`} />
  )
}
