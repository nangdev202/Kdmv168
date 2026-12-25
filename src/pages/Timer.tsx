import { useEffect, useState } from 'react'
import { useI18n } from '../i18n'
import { sfx, vibrate } from '../lib/fx'
import { clock } from '../lib/generate'
import { useStored } from '../lib/store'
import { toast } from '../components/ui/toast'
import Page from './Page'

type Mode = 'countdown' | 'stopwatch'

export default function Timer() {
  const { t } = useI18n()
  const [mode, setMode] = useStored<Mode>('wp:timer:mode', 'countdown')
  const [minutes, setMinutes] = useStored('wp:timer:minutes', 5)
  const [seconds, setSeconds] = useStored('wp:timer:seconds', 0)
  // Time is worked out from timestamps, so it stays right when the tab is in the background.
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [before, setBefore] = useState(0)
  const [now, setNow] = useState(0)
  const [laps, setLaps] = useState<number[]>([])

  const running = startedAt !== null
  const elapsed = before + (running ? Math.max(0, now - startedAt) : 0)
  const total = (minutes * 60 + seconds) * 1000
  const shown = mode === 'countdown' ? total - elapsed : elapsed
  const finished = mode === 'countdown' && total > 0 && elapsed >= total

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(timer)
  }, [running])

  useEffect(() => {
    if (!finished || !running) return
    setStartedAt(null)
    setBefore(total)
    sfx.win()
    toast.add({ id: 'timer', title: t.timer.done, type: 'info' })
    vibrate([200, 100, 200])
  }, [finished, running, total, t])

  const reset = () => {
    setStartedAt(null)
    setBefore(0)
    setLaps([])
  }
  const toggle = () => {
    if (running) {
      setBefore(before + Date.now() - startedAt)
      setStartedAt(null)
      return
    }
    if (finished) setBefore(0)
    const start = Date.now()
    setNow(start)
    setStartedAt(start)
  }
  const whole = (value: string, max: number) => Math.min(max, Math.max(0, Math.floor(Number(value)) || 0))

  return (
    <Page {...t.tools.timer}>
      <div className="card mx-auto flex max-w-2xl flex-col items-center gap-5">
        <div className="flex gap-2">
          {(['countdown', 'stopwatch'] as const).map((value) => (
            <button key={value} className={`btn ${mode === value ? 'btn-primary' : ''}`} aria-pressed={mode === value}
              onClick={() => { setMode(value); reset() }}>{t.timer[value]}</button>
          ))}
        </div>
        <p role="timer" className={`font-display text-7xl font-extrabold tabular-nums sm:text-9xl ${finished ? 'animate-pulse text-tangerine' : ''}`}>
          {/* Rounding up keeps 00:00 for the moment time is really up. */}
          {mode === 'countdown' ? clock(Math.ceil(shown / 1000) * 1000) : clock(shown, true)}
        </p>

        {mode === 'countdown' && (
          <>
            <div className="flex flex-wrap justify-center gap-2">
              {[1, 3, 5, 10, 15].map((m) => (
                <button key={m} className="btn" disabled={running} onClick={() => { setMinutes(m); setSeconds(0); reset() }}>{t.timer.preset(m)}</button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1 font-semibold">{t.timer.minutes}
                <input type="number" min={0} max={999} className="field" value={minutes} disabled={running} onChange={(e) => { setMinutes(whole(e.target.value, 999)); reset() }} />
              </label>
              <label className="grid gap-1 font-semibold">{t.timer.seconds}
                <input type="number" min={0} max={59} className="field" value={seconds} disabled={running} onChange={(e) => { setSeconds(whole(e.target.value, 59)); reset() }} />
              </label>
            </div>
          </>
        )}

        <div className="flex flex-wrap justify-center gap-2">
          <button className="btn btn-primary btn-lg" disabled={mode === 'countdown' && total === 0} onClick={toggle}>{running ? t.timer.pause : t.timer.start}</button>
          {mode === 'stopwatch' && <button className="btn" disabled={!running} onClick={() => setLaps([Date.now() - startedAt! + before, ...laps])}>{t.timer.lap}</button>}
          <button className="btn" onClick={reset}>{t.studio.reset}</button>
        </div>

        {laps.length > 0 && (
          <ol className="max-h-56 w-full max-w-xs overflow-auto">
            {laps.map((lap, i) => <li key={laps.length - i} className="flex justify-between py-1 tabular-nums"><span>#{laps.length - i}</span><b>{clock(lap, true)}</b></li>)}
          </ol>
        )}
      </div>
    </Page>
  )
}
