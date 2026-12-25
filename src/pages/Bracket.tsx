import ExportButtons from '../components/ExportButtons'
import NameListPanel, { useNames } from '../components/NameListPanel'
import StartCard from '../components/StartCard'
import { toast } from '../components/ui/toast'
import { useI18n } from '../i18n'
import { MAX_PLAYERS, makeSlots, playBracket } from '../lib/bracket'
import { sfx } from '../lib/fx'
import { useStored } from '../lib/store'
import Page from './Page'

interface State {
  slots: (string | null)[]
  picks: Record<string, string>
}

export default function Bracket() {
  const { t } = useI18n()
  const source = useNames('bracket')
  const [state, setState] = useStored<State>('wp:bracket:state', { slots: [], picks: {} })
  const rounds = playBracket(state.slots, state.picks)
  const champion = rounds.at(-1)?.[0].winner
  const roundName = (i: number) => (i === rounds.length - 1 ? t.bracket.final : t.bracket.round(i + 1))

  const draw = () => {
    sfx.shuffle()
    const before = state
    setState({ slots: makeSlots(source.list), picks: {} })
    if (before.slots.length) toast.add({ id: 'bracket-undo', title: t.bracket.replaced, type: 'success', timeout: 8000, actionProps: { children: t.remove.undo, onClick: () => setState(before) } })
  }
  const pick = (key: string, name: string, last: boolean) => {
    toast.close('bracket-undo')
    setState({ ...state, picks: { ...state.picks, [key]: name } })
    if (last) sfx.win()
  }

  const tables = [{
    name: t.tools.bracket.name,
    rows: [
      [t.bracket.roundHeader, t.data.nameHeader, t.data.nameHeader, t.draw.winner],
      ...rounds.flatMap((round, i) => round.map((m) => [roundName(i), m.players[0] ?? '', m.players[1] ?? '', m.winner ?? ''])),
    ],
  }]

  return (
    <Page {...t.tools.bracket}>
      <div className="grid gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <NameListPanel source={source} onListChange={() => {}}
          footer={rounds.length > 0 && <ExportButtons fileName="nissay-bracket" tables={tables} />}>
          {source.list.length > MAX_PLAYERS && <p role="status" className="text-base font-semibold text-tangerine">{t.bracket.tooMany(MAX_PLAYERS)}</p>}
          <button type="button" className="btn btn-primary" disabled={source.list.length < 2} onClick={draw}>{t.bracket.make}</button>
        </NameListPanel>

        <div className="grid min-w-0 content-start gap-4">
          {champion && (
            <div role="status" className="card result-pop text-center">
              <p className="text-lg font-semibold opacity-80">{t.bracket.champion}</p>
              <p className="winner font-display text-5xl leading-[1.3] font-extrabold break-words sm:text-6xl">{champion}</p>
            </div>
          )}
          {rounds.length === 0 ? (
            <StartCard label={t.bracket.make} disabled={source.list.length < 2} onClick={draw}>{t.bracket.empty}</StartCard>
          ) : (
            <div className="card flex gap-4 overflow-x-auto">
              {rounds.map((round, r) => (
                <section key={r} className="flex w-44 shrink-0 flex-col gap-3">
                  <h2 className="text-center text-lg font-bold">{roundName(r)}</h2>
                  <div className="flex flex-1 flex-col justify-around gap-3">
                    {round.map((match, m) => (
                      <div key={m} className="grid gap-1 rounded-2xl border-2 border-ink/10 p-1 dark:border-cream/15">
                        {match.players.map((name, i) => {
                          const bye = match.players[1] === null
                          return (
                            <button key={i} type="button" aria-pressed={!!name && match.winner === name}
                              disabled={bye || !match.players[0] || !match.players[1]}
                              onClick={() => pick(`${r}-${m}`, name!, r === rounds.length - 1)}
                              className={`rounded-xl px-2 py-1 text-left text-base break-words enabled:cursor-pointer enabled:hover:bg-ink/10 dark:enabled:hover:bg-cream/10 ${name && match.winner === name ? 'bg-lagoon/30 font-bold enabled:hover:bg-lagoon/40' : ''} ${name ? '' : 'opacity-60'}`}>
                              {name ?? (name === null ? t.bracket.bye : '…')}
                            </button>
                          )
                        })}
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </Page>
  )
}
