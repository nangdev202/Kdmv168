import { useState } from 'react'
import Loader from '../components/Loader'
import { useSuspense } from '../hooks/useSuspense'
import { useI18n } from '../i18n'
import { sfx } from '../lib/fx'
import { random } from '../lib/wheel'
import Page from './Page'

const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }

export default function Dice() {
  const { t } = useI18n()
  const [count, setCount] = useState(2)
  const [dice, setDice] = useState([1, 6])
  const [rolls, setRolls] = useState(0)
  const { busy, run } = useSuspense()
  const roll = () => {
    sfx.dice()
    run(land)
  }
  const land = () => {
    setDice(Array.from({ length: count }, () => 1 + Math.floor(random() * 6)))
    setRolls((r) => r + 1)
  }
  return (
    <Page {...t.tools.dice}>
      <div className="card flex flex-col items-center gap-6">
        <div className="flex min-h-24 flex-wrap items-center justify-center gap-4">
          {dice.map((value, i) => (
            <div key={`${rolls}-${i}`} role="img" aria-label={t.dice.die(value)} className={`grid size-24 grid-cols-3 gap-1 rounded-2xl border-4 border-ink bg-white p-3 ${rolls ? 'animate-flip' : ''}`}>
              {Array.from({ length: 9 }, (_, cell) => <span key={cell} className={`rounded-full ${PIPS[value].includes(cell) ? 'bg-ink' : ''}`} />)}
            </div>
          ))}
        </div>
        <p aria-live="polite" className="text-lg">{t.dice.total}: <b>{dice.reduce((a, b) => a + b, 0)}</b></p>
        <label className="grid gap-1 text-center font-semibold">{t.dice.count(count)}
          <input type="range" min={1} max={6} value={count} onChange={(e) => setCount(Number(e.target.value))} className="accent-tangerine" />
        </label>
        {busy && <Loader />}
        <button className="btn btn-primary" disabled={busy} onClick={roll}>{t.dice.roll}</button>
      </div>
    </Page>
  )
}
