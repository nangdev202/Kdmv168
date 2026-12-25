import { useState } from 'react'
import ExportButtons from '../components/ExportButtons'
import { useI18n } from '../i18n'
import { sfx } from '../lib/fx'
import { useStored } from '../lib/store'
import { toast } from '../components/ui/toast'
import Page from './Page'

interface Player { id: number; name: string; score: number }

export default function Scoreboard() {
  const { t } = useI18n()
  const [stored, setStored] = useStored<Player[] | null>('wp:score', null)
  const [name, setName] = useState('')
  const players = stored ?? [1, 2].map((n) => ({ id: n, name: t.teams.team(n), score: 0 }))
  const best = Math.max(...players.map((p) => p.score))
  const tied = players.every((p) => p.score === best)

  // Any newer change makes an older undo unsafe.
  const change = (next: Player[]) => {
    toast.close('score-undo')
    setStored(next)
  }
  const undoable = (next: Player[], message: string) => {
    setStored(next)
    toast.add({ id: 'score-undo', title: message, type: 'success', timeout: 8000, actionProps: { children: t.remove.undo, onClick: () => setStored(players) } })
  }
  const update = (id: number, patch: Partial<Player>) => change(players.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  const add = () => {
    const id = Math.max(0, ...players.map((p) => p.id)) + 1
    change([...players, { id, name: name.trim() || t.teams.team(players.length + 1), score: 0 }])
    setName('')
  }
  const ranked = [...players].sort((a, b) => b.score - a.score)
  const tables = [{ name: t.tools.score.name, rows: [[t.data.nameHeader, t.score.points], ...ranked.map((p) => [p.name, String(p.score)])] }]

  return (
    <Page {...t.tools.score}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {players.map((player) => (
          <div key={player.id} className={`card flex flex-col items-center gap-3 ${!tied && player.score === best ? '!border-sun' : ''}`}>
            <input className="w-full bg-transparent text-center font-display text-2xl font-bold outline-none focus:underline"
              value={player.name} aria-label={t.data.nameHeader} onChange={(e) => update(player.id, { name: e.target.value })} />
            <p className="font-display text-7xl font-extrabold tabular-nums">{player.score}</p>
            <div className="flex gap-2">
              <button className="btn px-6 text-2xl" aria-label={`${player.name} −1`} onClick={() => update(player.id, { score: player.score - 1 })}>−</button>
              <button className="btn btn-primary px-6 text-2xl" aria-label={`${player.name} +1`} onClick={() => { sfx.pop(); update(player.id, { score: player.score + 1 }) }}>+</button>
            </div>
            <button className="text-base underline opacity-80" onClick={() => undoable(players.filter((p) => p.id !== player.id), t.toast.removed(player.name))}>{t.saved.remove}</button>
          </div>
        ))}
      </div>
      <div className="card mt-6 flex flex-col gap-4">
        <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); add() }}>
          <input className="field min-w-0 flex-1" value={name} onChange={(e) => setName(e.target.value)} placeholder={t.score.newName} aria-label={t.score.newName} />
          <button className="btn btn-primary">{t.score.add}</button>
          <button type="button" className="btn" onClick={() => undoable(players.map((p) => ({ ...p, score: 0 })), t.toast.scoresReset)}>{t.score.reset}</button>
        </form>
        <ExportButtons fileName="nissay-scores" tables={tables} />
      </div>
    </Page>
  )
}
