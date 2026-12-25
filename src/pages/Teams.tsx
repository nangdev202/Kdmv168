import { useState } from 'react'
import ExportButtons from '../components/ExportButtons'
import NameListPanel, { useNames } from '../components/NameListPanel'
import Loader from '../components/Loader'
import Spinner from '../components/Spinner'
import StartCard from '../components/StartCard'
import { useSuspense } from '../hooks/useSuspense'
import { useI18n } from '../i18n'
import { sfx } from '../lib/fx'
import { useStored } from '../lib/store'
import { splitTeams } from '../lib/wheel'
import Page from './Page'

export default function Teams() {
  const { t } = useI18n()
  const source = useNames('teams')
  const [form, setForm] = useStored('wp:teams:options', { by: 'count', value: 2, names: '', leader: false })
  const [teams, setTeams] = useState<string[][]>([])
  const { busy, run, cancel } = useSuspense()
  const make = () => {
    sfx.shuffle()
    setTeams([])
    run(() => {
      const count = form.by === 'size' ? Math.ceil(source.list.length / form.value) : form.value
      setTeams(splitTeams(source.list, count))
      sfx.win()
    })
  }
  const names = form.names.split('\n').map((n) => n.trim()).filter(Boolean)
  const teamName = (i: number) => names[i] ?? t.teams.team(i + 1)
  // Teams are dealt from a shuffled list, so the first member is already a random pick.
  const member = (name: string, j: number) => (form.leader && j === 0 ? `★ ${name}` : name)
  const rows = teams.flatMap((team, i) => team.map((name, j) => [teamName(i), member(name, j)]))
  const reshape = (patch: Partial<typeof form>) => {
    cancel()
    setTeams([])
    setForm({ ...form, ...patch })
  }
  const tables = [{ name: t.tools.teams.name, rows: [[t.data.teamHeader, t.data.nameHeader], ...rows] }]

  return (
    <Page {...t.tools.teams}>
      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <NameListPanel source={source} onListChange={() => { cancel(); setTeams([]) }}
          footer={teams.length > 0 && <ExportButtons fileName="nissay-teams" tables={tables} />}>
          <label className="grid gap-1 font-semibold">{t.teams.by}
            <select className="field" value={form.by} onChange={(e) => reshape({ by: e.target.value })}>
              <option value="count">{t.teams.count}</option>
              <option value="size">{t.teams.size}</option>
            </select>
          </label>
          <input type="number" min={form.by === 'size' ? 1 : 2} aria-label={form.by === 'size' ? t.teams.size : t.teams.count} className="field" value={form.value}
            onChange={(e) => reshape({ value: Math.max(1, Math.floor(Number(e.target.value))) })} />
          <label className="grid gap-1 font-semibold">{t.teams.custom}
            <textarea className="field h-20" value={form.names} onChange={(e) => setForm({ ...form, names: e.target.value })} />
          </label>
          <label className="flex items-center gap-2 font-semibold">
            <input type="checkbox" className="size-4 accent-tangerine" checked={form.leader} onChange={(e) => setForm({ ...form, leader: e.target.checked })} /> {t.teams.leader}
          </label>
          <button className="btn btn-primary" disabled={busy || source.list.length < 2} onClick={make}>{busy && <Spinner className="mr-2 size-4" />}{t.teams.make}</button>
        </NameListPanel>
        <div className="grid content-start gap-4 sm:grid-cols-2">
          {busy && <Loader />}
          {!busy && !teams.length && <StartCard className="sm:col-span-2" label={t.teams.make} disabled={source.list.length < 2} onClick={make} />}
          {teams.map((team, i) => (
            <div key={i} className="card">
              <h2 className="text-xl font-bold">{teamName(i)}</h2>
              <ul>{team.map((name, j) => <li key={j}>{member(name, j)}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </Page>
  )
}
