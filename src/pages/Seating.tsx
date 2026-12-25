import { useState } from 'react'
import ExportButtons from '../components/ExportButtons'
import NameListPanel, { useNames } from '../components/NameListPanel'
import StartCard from '../components/StartCard'
import { toast } from '../components/ui/toast'
import { useI18n } from '../i18n'
import { sfx } from '../lib/fx'
import { useStored } from '../lib/store'
import { shuffle } from '../lib/wheel'
import Page from './Page'

export default function Seating() {
  const { t } = useI18n()
  const source = useNames('seating')
  const [across, setAcross] = useStored('wp:seating:across', 4)
  const [seats, setSeats] = useStored<string[]>('wp:seating:seats', [])
  const [chosen, setChosen] = useState<number | null>(null)

  const change = (next: string[]) => {
    setSeats(next)
    setChosen(null)
  }
  const draw = () => {
    sfx.shuffle()
    const before = seats
    change(shuffle(source.list))
    if (before.length) toast.add({ id: 'seats-undo', title: t.seating.replaced, type: 'success', timeout: 8000, actionProps: { children: t.remove.undo, onClick: () => change(before) } })
  }
  // Press one seat, then another, to swap them.
  const press = (i: number) => {
    if (chosen === null) return setChosen(i)
    toast.close('seats-undo')
    const next = [...seats]
    ;[next[chosen], next[i]] = [next[i], next[chosen]]
    change(next)
  }

  const rows = Array.from({ length: Math.ceil(seats.length / across) }, (_, i) => seats.slice(i * across, (i + 1) * across))
  const tables = [{
    name: t.tools.seating.name,
    rows: [Array.from({ length: across }, (_, i) => t.seating.seat(i + 1)), ...rows],
  }]

  return (
    <Page {...t.tools.seating}>
      <div className="grid gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <NameListPanel source={source} onListChange={() => {}}
          footer={seats.length > 0 && <ExportButtons fileName="kdmv-seating" tables={tables} />}>
          <label className="grid gap-1 font-semibold">{t.seating.across}
            <input type="number" min={1} max={10} className="field" value={across}
              onChange={(e) => setAcross(Math.min(10, Math.max(1, Math.floor(Number(e.target.value)) || 1)))} />
          </label>
          <button type="button" className="btn btn-primary" disabled={source.list.length < 2} onClick={draw}>{t.seating.make}</button>
        </NameListPanel>

        {seats.length === 0 ? (
          <StartCard label={t.seating.make} disabled={source.list.length < 2} onClick={draw}>{t.seating.empty}</StartCard>
        ) : (
          <div className="card min-w-0 content-start">
            <p className="mx-auto mb-4 max-w-xs rounded-full bg-ink/10 py-1 text-center text-base font-bold dark:bg-cream/10">{t.seating.front}</p>
            <div className="overflow-x-auto">
              <ul className="grid gap-2" style={{ gridTemplateColumns: `repeat(${across}, minmax(4.5rem, 1fr))` }}>
                {seats.map((name, i) => (
                  <li key={i} className="grid">
                    <button type="button" aria-pressed={chosen === i} onClick={() => press(i)}
                      className={`min-h-16 cursor-pointer rounded-2xl border-2 p-2 text-base font-semibold break-words ${chosen === i ? 'border-tangerine bg-tangerine/20' : 'border-ink/10 hover:bg-ink/5 dark:border-cream/15 dark:hover:bg-cream/10'}`}>
                      {name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-3 text-center text-sm opacity-80">{t.seating.tip}</p>
          </div>
        )}
      </div>
    </Page>
  )
}
