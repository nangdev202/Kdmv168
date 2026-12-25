import { useState } from 'react'
import { useI18n } from '../i18n'
import { sfx } from '../lib/fx'
import { random } from '../lib/wheel'
import Page from './Page'

export default function Coin() {
  const { t } = useI18n()
  const [flip, setFlip] = useState({ turns: 0, heads: true })
  const [score, setScore] = useState({ heads: 0, tails: 0 })
  const toss = () => {
    sfx.coin()
    const heads = random() < 0.5
    setFlip((f) => ({ heads, turns: f.turns + 1 }))
    setScore((s) => (heads ? { ...s, heads: s.heads + 1 } : { ...s, tails: s.tails + 1 }))
  }
  return (
    <Page {...t.tools.coin}>
      <div className="card mx-auto flex max-w-2xl flex-col items-center gap-6">
        <div key={flip.turns} className={`grid size-48 place-items-center rounded-full border-8 border-ink font-display text-3xl font-extrabold text-ink ${flip.heads ? 'bg-sun' : 'bg-lagoon'} ${flip.turns ? 'animate-flip' : ''}`}>
          {flip.heads ? t.coin.heads : t.coin.tails}
        </div>
        <button className="btn btn-primary btn-lg" onClick={toss}>{t.coin.flip}</button>
        <p aria-live="polite">{t.coin.heads}: <b>{score.heads}</b> · {t.coin.tails}: <b>{score.tails}</b></p>
      </div>
    </Page>
  )
}
