import { useEffect, useState } from 'react'
import ExportButtons from '../components/ExportButtons'
import NameListPanel, { useNames } from '../components/NameListPanel'
import { useI18n } from '../i18n'
import { sfx } from '../lib/fx'
import { useStored } from '../lib/store'
import { drawWinners } from '../lib/wheel'
import Page from './Page'

interface Result { prize: string; winner: string }

export default function Draw() {
  const { t } = useI18n()
  const source = useNames('draw')
  const [storedPrizes, setPrizes] = useStored<string | null>('wp:draw:prizes', null)
  // Kept after a reload: a draw is a record someone may still need.
  const [results, setResults] = useStored<Result[]>('wp:draw:results', [])
  const [hidden, setHidden] = useState(0)
  const prizeText = storedPrizes ?? t.draw.defaults.join('\n')
  const prizes = prizeText.split('\n').map((p) => p.trim()).filter(Boolean)
  const drawing = hidden > 0
  const people = new Set(source.list).size

  // Winners appear one at a time, last prize first, so the top prize comes at the end.
  useEffect(() => {
    if (!hidden) return
    const timer = setTimeout(() => {
      setHidden(hidden - 1)
      if (hidden === 1) sfx.win()
      else sfx.pop()
    }, 1000)
    return () => clearTimeout(timer)
  }, [hidden])

  const draw = () => {
    if (results.length && !confirm(t.draw.confirm)) return
    const winners = drawWinners(source.list, prizes.length)
    setResults(winners.map((winner, i) => ({ prize: prizes[i], winner })))
    setHidden(winners.length)
    sfx.shuffle()
  }

  const tables = [{ name: t.tools.draw.name, rows: [[t.draw.prize, t.draw.winner], ...results.map((r) => [r.prize, r.winner])] }]

  return (
    <Page {...t.tools.draw}>
      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <NameListPanel source={source} onListChange={() => {}}>
          <label className="grid gap-1 font-semibold">{t.draw.prizes(prizes.length)}
            <textarea className="field h-28" value={prizeText} disabled={drawing} onChange={(e) => setPrizes(e.target.value)} />
          </label>
          <p className="text-sm opacity-80">{t.draw.hint}</p>
          {prizes.length > people && <p role="status" className="text-base font-semibold text-tangerine">{t.draw.short(people)}</p>}
          <button className="btn btn-primary" disabled={drawing || !people || !prizes.length} onClick={draw}>{t.draw.button}</button>
        </NameListPanel>

        {results.length > 0 && (
          <div className="card flex flex-col gap-4">
            <ol aria-live="polite" className="grid gap-3">
              {results.map((result, i) => (
                <li key={i} className="rounded-2xl border-2 border-ink/10 p-4 text-center dark:border-cream/10">
                  <p className="font-semibold opacity-80">{result.prize}</p>
                  {i < hidden
                    ? <p className="animate-pulse font-display text-4xl font-extrabold opacity-30">?</p>
                    : <p className="result-pop font-display text-4xl leading-[1.3] font-extrabold break-words sm:text-5xl">{result.winner}</p>}
                </li>
              ))}
            </ol>
            {!drawing && (
              <>
                <ExportButtons fileName="kdmv-draw" tables={tables} />
                <button className="btn" onClick={() => confirm(t.draw.confirmClear) && setResults([])}>{t.studio.clear}</button>
              </>
            )}
          </div>
        )}
      </div>
    </Page>
  )
}
