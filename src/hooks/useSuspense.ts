import { useEffect, useRef, useState } from 'react'

/** Holds a result back for a moment so there is something to wait for. */
export function useSuspense(milliseconds = 1400) {
  const [busy, setBusy] = useState(false)
  const timer = useRef(0)
  const cancel = () => {
    clearTimeout(timer.current)
    setBusy(false)
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  const run = (reveal: () => void) => {
    clearTimeout(timer.current)
    setBusy(true)
    const wait = matchMedia('(prefers-reduced-motion: reduce)').matches ? 150 : milliseconds
    timer.current = window.setTimeout(() => {
      setBusy(false)
      reveal()
    }, wait)
  }

  return { busy, run, cancel }
}
