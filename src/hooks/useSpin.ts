import { useEffect, useRef, useState } from 'react'
import { sfx, vibrate } from '../lib/fx'
import { pickIndex, slices, spinTarget, type Entry } from '../lib/wheel'

interface Options {
  entries: Entry[]
  seconds: number
  backwards: boolean
  onStart: () => void
  onResult: (winner: Entry) => void
}

/** Draws the winner first, then animates the wheel to it with ticks along the way. */
export function useSpin({ entries, seconds, backwards, onStart, onResult }: Options) {
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const pointer = useRef<HTMLDivElement>(null)
  const frame = useRef(0)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const spin = () => {
    if (spinning || entries.length < 2) return
    const index = pickIndex(entries)
    const from = rotation
    const to = spinTarget(from, entries, index, Math.max(3, Math.round(seconds * 1.2)), backwards)
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 300 : seconds * 1000
    const bounds = slices(entries)
    let last = -1
    let lastTick = 0
    let start: number | undefined
    setSpinning(true)
    sfx.whoosh()
    onStart()

    const step = (now: number) => {
      start ??= now
      const progress = Math.min(1, (now - start) / duration)
      const angle = from + (to - from) * (1 - (1 - progress) ** 4)
      setRotation(angle)
      const under = (360 - (angle % 360)) % 360
      const current = bounds.findIndex((s) => under < s.end)
      // At full speed slices pass faster than the ear can separate, so ticks are spaced out.
      if (last !== -1 && current !== last && now - lastTick > 45) {
        lastTick = now
        sfx.tick()
        vibrate(5)
        if (duration > 300) pointer.current?.animate([{ rotate: backwards ? '18deg' : '-18deg' }, { rotate: '0deg' }], { duration: 120 })
      }
      last = current
      if (progress < 1) {
        frame.current = requestAnimationFrame(step)
        return
      }
      setSpinning(false)
      onResult(entries[index])
      sfx.win()
      vibrate([60, 50, 120])
    }
    frame.current = requestAnimationFrame(step)
  }

  // Ctrl/⌘ + Enter spins from anywhere on the page, unless a dialog is open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || !(e.ctrlKey || e.metaKey) || document.querySelector('dialog[open]')) return
      e.preventDefault()
      spin()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  return { rotation, spinning, spin, pointer }
}
