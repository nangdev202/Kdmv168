import type { RefObject } from 'react'

/** The round button in the middle of a wheel, with the tip that points at the winner. */
export default function SpinButton({ label, disabled, onClick, pointer }: { label: string; disabled: boolean; onClick: () => void; pointer: RefObject<HTMLDivElement | null> }) {
  return (
    <>
      {/* A square with one corner on the centre, turned so the opposite corner points up. */}
      <div ref={pointer} aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 size-0">
        <div className="absolute bottom-0 left-0 size-12 origin-bottom-left -rotate-45 spin-tip bg-ink sm:size-14 dark:bg-[#e9ddf7]" />
      </div>
      <button type="button" onClick={onClick} disabled={disabled}
        className="spin-btn absolute top-1/2 left-1/2 size-24 -translate-1/2 cursor-pointer rounded-full bg-ink font-display text-xl font-extrabold tracking-wide text-cream transition hover:brightness-125 disabled:cursor-default disabled:hover:brightness-100 sm:size-28 dark:bg-[#e9ddf7] dark:text-ink">
        {label}
      </button>
    </>
  )
}
