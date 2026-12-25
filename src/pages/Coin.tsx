import { useState } from 'react'
import { useI18n } from '../i18n'
import { sfx } from '../lib/fx'
import { random } from '../lib/wheel'
import { useStored } from '../lib/store'
import Page from './Page'

export default function Coin() {
  const { t } = useI18n()
  const [turns, setTurns] = useState(0)
  const [heads, setHeads] = useStored('wp:coin:heads', true)
  const [score, setScore] = useStored('wp:coin:score', { heads: 0, tails: 0 })
  const toss = () => {
    sfx.coin()
    const next = random() < 0.5
    setHeads(next)
    setTurns((n) => n + 1)
    setScore((s) => (next ? { ...s, heads: s.heads + 1 } : { ...s, tails: s.tails + 1 }))
  }
  return (
    <Page {...t.tools.coin}>
      <div className="card mx-auto flex max-w-2xl flex-col items-center gap-6">
        <div key={turns} className={`grid size-48 place-items-center rounded-full border-8 border-ink font-display text-3xl font-extrabold text-ink ${heads ? 'bg-sun' : 'bg-lagoon'} ${turns ? 'animate-flip' : ''}`}>
          {heads ? t.coin.heads : t.coin.tails}
        </div>
        <button className="btn btn-primary btn-lg" onClick={toss}>{t.coin.flip}</button>
        <p aria-live="polite">{t.coin.heads}: <b>{score.heads}</b> · {t.coin.tails}: <b>{score.tails}</b></p>
      </div>
    </Page>
  )
}
