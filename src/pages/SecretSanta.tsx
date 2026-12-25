import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import NameListPanel, { useNames } from '../components/NameListPanel'
import { toast } from '../components/ui/toast'
import { useI18n } from '../i18n'
import { sfx } from '../lib/fx'
import { decodePair, drawSanta, encodePair, type Pair } from '../lib/santa'
import { useStored } from '../lib/store'
import Page from './Page'

export default function SecretSanta() {
  const { t } = useI18n()
  const { hash } = useLocation()
  // A private link shows one person's match and nothing else.
  return (
    <Page title={t.santa.title} blurb={t.santa.blurb}>
      {hash ? <Invitation key={hash} pair={decodePair(hash.slice(1))} /> : <Organiser />}
    </Page>
  )
}

function Match({ pair: [giver, receiver] }: { pair: Pair }) {
  const { t } = useI18n()
  return (
    <p aria-live="polite" className="break-words">
      {t.santa.buysFor(giver)}
      <strong className="my-3 block font-display text-4xl leading-[1.4] text-tangerine sm:text-5xl">🎁 {receiver}</strong>
    </p>
  )
}

function Invitation({ pair }: { pair: Pair | null }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  return (
    <div className="card mx-auto grid max-w-xl justify-items-center gap-4 py-8 text-center">
      {!pair ? <p>{t.santa.badLink}</p> : open ? <Match pair={pair} /> : (
        <>
          <p className="text-xl font-bold break-words">{t.santa.hello(pair[0])}</p>
          <button className="btn btn-primary btn-lg" onClick={() => { sfx.win(); setOpen(true) }}>{t.santa.reveal}</button>
        </>
      )}
      <Link to="/secret-santa" className="underline underline-offset-4">{t.santa.own}</Link>
    </div>
  )
}

function Organiser() {
  const { t } = useI18n()
  const source = useNames('santa')
  const [pairs, setPairs] = useStored<Pair[]>('wp:santa:result', [])
  // Whose turn it is to look, and whether their match is showing.
  const [turn, setTurn] = useState<{ name: string; open: boolean } | null>(null)
  const names = source.list
  const repeated = new Set(names).size !== names.length
  // A draw only counts while it is for exactly these people.
  const current = pairs.length === names.length && pairs.every(([giver]) => names.includes(giver))
  const chosen = current ? pairs.find(([giver]) => giver === turn?.name) : undefined

  const draw = () => {
    if (current && !confirm(t.santa.confirm)) return
    sfx.shuffle()
    setTurn(null)
    setPairs(drawSanta(names))
  }

  const copy = async (pair: Pair) => {
    const link = `${location.origin}/secret-santa#${encodePair(pair)}`
    try {
      await navigator.clipboard.writeText(link)
      toast.add({ title: t.santa.copied(pair[0]), type: 'success' })
    } catch {
      prompt(t.studio.copyPrompt, link)
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[22rem_1fr]">
      <NameListPanel source={source} onListChange={() => setTurn(null)}>
        <button className="btn btn-primary" disabled={names.length < 3 || repeated} onClick={draw}>{current ? t.santa.redraw : t.santa.draw}</button>
        {names.length < 3 && <p className="text-sm">{t.santa.needThree}</p>}
        {repeated && <p className="text-sm">{t.santa.repeated}</p>}
      </NameListPanel>

      <div className="card grid gap-4">
        {!current ? <p>{t.santa.empty}</p> : turn && chosen ? (
          <div className="grid justify-items-center gap-4 py-6 text-center">
            {turn.open ? <Match pair={chosen} /> : <p className="text-xl font-bold break-words">{t.santa.pass(turn.name)}</p>}
            <button className="btn btn-primary" onClick={() => setTurn(turn.open ? null : { ...turn, open: true })}>
              {turn.open ? t.santa.hide : t.santa.reveal}
            </button>
            {!turn.open && <button className="btn" onClick={() => setTurn(null)}>{t.santa.back}</button>}
          </div>
        ) : (
          <>
            <p>{t.santa.how}</p>
            <ul className="grid gap-2">
              {names.map((name) => (
                <li key={name} className="flex flex-wrap items-center gap-2">
                  <span className="min-w-0 flex-1 font-semibold break-words">{name}</span>
                  <button className="btn" onClick={() => setTurn({ name, open: false })}>{t.santa.look}</button>
                  <button className="btn" onClick={() => copy(pairs.find(([giver]) => giver === name)!)}>{t.santa.link}</button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
