import { useEffect, useState } from 'react'
import ExportButtons from '../components/ExportButtons'
import ResultDialog from '../components/ResultDialog'
import NameListPanel, { useNames } from '../components/NameListPanel'
import SpinButton from '../components/SpinButton'
import Wheel from '../components/Wheel'
import { useSpin } from '../hooks/useSpin'
import { useI18n } from '../i18n'
import { sfx } from '../lib/fx'
import { PALETTES, useStored } from '../lib/store'
import { pickIndex, ticketPool, type Entry } from '../lib/wheel'
import { toast } from '../components/ui/toast'
import Page from './Page'

/** `winner` is null until that prize has been drawn. */
interface Result { prize: string; winner: string | null }

interface Options {
  method: 'wheel' | 'step' | 'auto'
  lastFirst: boolean
  repeat: boolean
  seconds: number
  /** Wheel method: carry on to the next prize without another click. */
  keepSpinning: boolean
}

const DEFAULTS: Options = { method: 'wheel', lastFirst: true, repeat: false, seconds: 4, keepSpinning: false }

export default function Draw() {
  const { t } = useI18n()
  const source = useNames('draw')
  const [storedPrizes, setPrizes] = useStored<string | null>('wp:draw:prizes', null)
  const [storedOptions, setOptions] = useStored<Options>('wp:draw:options', DEFAULTS)
  // Kept after a reload: a draw is a record someone may still need, and can be resumed.
  const [results, setResults] = useStored<Result[]>('wp:draw:results', [])
  const [running, setRunning] = useState(false)
  // What the wheel showed for the latest spin, so it doesn't rearrange under the pointer.
  const [shown, setShown] = useState<Entry[] | null>(null)
  const [latest, setLatest] = useState<number | null>(null)
  // The prize whose winner is being celebrated in the popup.
  const [popup, setPopup] = useState<number | null>(null)

  const options = { ...DEFAULTS, ...storedOptions }
  const { method } = options
  const set = (patch: Partial<Options>) => {
    setOptions({ ...options, ...patch })
    setRunning(false)
  }

  const prizeText = storedPrizes ?? t.draw.defaults.join('\n')
  const prizes = prizeText.split('\n').map((p) => p.trim()).filter(Boolean)
  const people = new Set(source.list).size
  const pool = ticketPool(source.list, results.flatMap((r) => r.winner ?? []), options.repeat)

  const waiting = results.flatMap((r, i) => (r.winner === null ? [i] : []))
  const pending = (options.lastFirst ? waiting.at(-1) : waiting[0]) ?? -1
  const canDraw = pending !== -1 && pool.length > 0
  const drawn = results.filter((r) => r.winner !== null)

  const award = (winner: string) => {
    // Ignored if the draw was replaced or undone while this spin was running.
    setResults((all) => (all !== results ? all : all.map((r, i) => (i === pending ? { ...r, winner } : r))))
    setLatest(pending)
    setPopup(pending)
  }

  const { rotation, spinning, spin, pointer } = useSpin({
    entries: method === 'wheel' && canDraw ? pool : [],
    seconds: options.seconds,
    backwards: false,
    onStart: () => setShown(pool),
    onResult: ({ label }) => award(label),
  })

  const next = () => {
    if (!canDraw || spinning) return
    // A wheel needs two slices to turn; the last name left simply wins.
    if (method === 'wheel' && pool.length > 1) return spin()
    award(pool[pickIndex(pool)].label)
    setShown(pool)
    sfx.win()
  }

  // Runs the queued draw, and keeps going when the method is automatic.
  useEffect(() => {
    if (!running || spinning) return
    if (!canDraw) {
      setRunning(false)
      return
    }
    const first = drawn.length === 0
    const timer = setTimeout(() => {
      next()
      if (method === 'step' || (method === 'wheel' && !options.keepSpinning)) setRunning(false)
    }, first ? 300 : method === 'auto' ? options.seconds * 1000 : 1800)
    return () => clearTimeout(timer)
  }, [running, spinning, results])

  const offerUndo = (message: string) => {
    const before = results
    const restore = () => { setResults(before); setRunning(false); setShown(null); setLatest(null) }
    toast.add({ id: 'draw-undo', title: message, type: 'success', timeout: 8000, actionProps: { children: t.remove.undo, onClick: restore } })
  }

  const start = () => {
    if (drawn.length) offerUndo(t.toast.drawReplaced)
    const count = options.repeat ? prizes.length : Math.min(prizes.length, people)
    setResults(prizes.slice(0, count).map((prize) => ({ prize, winner: null })))
    setShown(null)
    setLatest(null)
    setRunning(true)
    sfx.shuffle()
  }

  const clear = () => {
    offerUndo(t.toast.drawCleared)
    setResults([])
    setShown(null)
    setLatest(null)
    setRunning(false)
  }

  const busy = spinning || running
  const announced = latest !== null && !spinning ? results[latest] : undefined
  const celebrated = popup !== null && !spinning ? results[popup] : undefined
  const tables = [{ name: t.tools.draw.name, rows: [[t.draw.prize, t.draw.winner], ...drawn.map((r) => [r.prize, r.winner!])] }]

  return (
    <Page {...t.tools.draw}>
      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <NameListPanel source={source} onListChange={() => setShown(null)}>
          <label className="grid gap-1 font-semibold">{t.draw.prizes(prizes.length)}
            <textarea className="field h-28" value={prizeText} disabled={busy} onChange={(e) => setPrizes(e.target.value)} />
          </label>

          <fieldset disabled={busy} className="grid gap-3 rounded-2xl border-2 border-ink/10 p-3 dark:border-cream/15">
            <label className="grid gap-1 font-semibold">{t.draw.method}
              <select className="field" value={method} onChange={(e) => set({ method: e.target.value as Options['method'] })}>
                <option value="wheel">{t.draw.wheel}</option>
                <option value="step">{t.draw.step}</option>
                <option value="auto">{t.draw.auto}</option>
              </select>
            </label>
            <label className="grid gap-1 font-semibold">{t.draw.order}
              <select className="field" value={options.lastFirst ? 'last' : 'first'} onChange={(e) => set({ lastFirst: e.target.value === 'last' })}>
                <option value="last">{t.draw.lastFirst}</option>
                <option value="first">{t.draw.firstFirst}</option>
              </select>
            </label>
            {method !== 'step' && (
              <label className="grid gap-1 font-semibold">{method === 'wheel' ? t.studio.spinTime(options.seconds) : t.draw.gap(options.seconds)}
                <input type="range" min={1} max={10} value={options.seconds} className="accent-tangerine" onChange={(e) => set({ seconds: Number(e.target.value) })} />
              </label>
            )}
            {method === 'wheel' && (
              <label className="flex items-center gap-2 font-semibold">
                <input type="checkbox" className="size-4 accent-tangerine" checked={options.keepSpinning} onChange={(e) => set({ keepSpinning: e.target.checked })} /> {t.draw.keepSpinning}
              </label>
            )}
            <label className="flex items-center gap-2 font-semibold">
              <input type="checkbox" className="size-4 accent-tangerine" checked={options.repeat} onChange={(e) => set({ repeat: e.target.checked })} /> {t.draw.repeat}
            </label>
          </fieldset>

          <p className="text-sm opacity-80">{t.draw.hint}</p>
          {!options.repeat && prizes.length > people && <p role="status" className="text-base font-semibold text-tangerine">{t.draw.short(people)}</p>}
          <button className="btn btn-primary" disabled={busy || !people || !prizes.length} onClick={start}>{t.draw.button}</button>
        </NameListPanel>

        <div className="flex flex-col gap-6">
          <div className="card flex flex-col items-center gap-4">
            {method === 'wheel' && (
              <div className="relative w-full max-w-[clamp(18rem,calc(100dvh-17rem),36rem)]">
                <div className="aspect-square overflow-hidden rounded-full">
                  <Wheel entries={shown ?? pool} colors={PALETTES.Fiesta} rotation={rotation} scale={1} label={t.studio.wheelLabel((shown ?? pool).length)} />
                </div>
                <div ref={pointer} aria-hidden className="absolute origin-top -top-2 left-1/2 h-12 w-9 -translate-x-1/2 bg-ink [clip-path:polygon(0_0,100%_0,50%_100%)] dark:bg-cream" />
                {/* Starts a new draw when no prize is waiting, otherwise spins for the next one. */}
                <SpinButton label={t.studio.spin} disabled={busy || !people || !prizes.length} onClick={canDraw ? next : start} />
              </div>
            )}
            {method === 'wheel' && canDraw && <p className="text-xl font-semibold">{t.draw.spinFor(results[pending].prize)}</p>}
            {method !== 'wheel' && !canDraw && !busy && (
              <button className="btn btn-primary btn-lg" disabled={!people || !prizes.length} onClick={start}>{t.draw.button}</button>
            )}
            {method === 'step' && canDraw && (
              <button className="btn btn-primary btn-lg" disabled={busy} onClick={next}>
                {t.draw.drawFor(results[pending].prize)}
              </button>
            )}
            {method === 'auto' && canDraw && !running && <button className="btn btn-primary btn-lg" onClick={() => setRunning(true)}>{t.draw.resume}</button>}
            {running && method !== 'step' && (method === 'auto' || options.keepSpinning) && <button className="btn" onClick={() => setRunning(false)}>{t.timer.pause}</button>}
            <p aria-live="polite" className="text-center empty:hidden">
              {method === 'wheel' && announced?.winner && (
                <>
                  <span className="block text-xl font-semibold opacity-80">{announced.prize}</span>
                  <span className="result-pop block font-display text-5xl leading-[1.3] font-extrabold break-words sm:text-7xl">{announced.winner}</span>
                </>
              )}
            </p>
          </div>

          {results.length > 0 && (
            <div className="card flex flex-col gap-4">
              <ol aria-live="polite" className="grid gap-3">
                {results.map((result, i) => (
                  <li key={i} className={`rounded-2xl border-2 p-4 text-center ${i === pending ? 'border-tangerine' : 'border-ink/10 dark:border-cream/10'}`}>
                    <p className="font-semibold opacity-80">{result.prize}</p>
                    {result.winner === null
                      ? <p className="font-display text-4xl font-extrabold opacity-30">?</p>
                      : <p className="result-pop font-display text-4xl leading-[1.3] font-extrabold break-words sm:text-5xl">{result.winner}</p>}
                  </li>
                ))}
              </ol>
              {drawn.length > 0 && !busy && (
                <>
                  <ExportButtons fileName="kdmv-draw" tables={tables} />
                  <button className="btn" onClick={clear}>{t.studio.clear}</button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      {celebrated?.winner && (
        // Closes by itself only while more winners are on the way, ahead of the next one.
        <ResultDialog key={popup} title={celebrated.prize} label={celebrated.winner} eliminating={false}
          autoClose={running ? 1.5 : 0} onClose={() => setPopup(null)} />
      )}
    </Page>
  )
}
