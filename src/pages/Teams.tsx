import { useState } from 'react'
import ExportButtons from '../components/ExportButtons'
import NameListPanel, { useNames } from '../components/NameListPanel'
import Loader from '../components/Loader'
import Spinner from '../components/Spinner'
import StartCard from '../components/StartCard'
import { useSuspense } from '../hooks/useSuspense'
import { useI18n } from '../i18n'
import { sfx } from '../lib/fx'
import { splitTeams } from '../lib/wheel'
import Page from './Page'

export default function Teams() {
  const { t } = useI18n()
  const source = useNames('teams')
  const [count, setCount] = useState(2)
  const [teams, setTeams] = useState<string[][]>([])
  const { busy, run, cancel } = useSuspense()
  const make = () => {
    sfx.shuffle()
    setTeams([])
    run(() => {
      setTeams(splitTeams(source.list, count))
      sfx.win()
    })
  }
  const rows = teams.flatMap((team, i) => team.map((name) => [t.teams.team(i + 1), name]))
  const tables = [{ name: t.tools.teams.name, rows: [[t.data.teamHeader, t.data.nameHeader], ...rows] }]

  return (
    <Page {...t.tools.teams}>
      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <NameListPanel source={source} onListChange={() => { cancel(); setTeams([]) }}
          footer={teams.length > 0 && <ExportButtons fileName="kdmv-teams" tables={tables} />}>
          <label className="grid gap-1 font-semibold">{t.teams.count}
            <input type="number" min={2} className="field" value={count} onChange={(e) => setCount(Math.max(2, Math.floor(Number(e.target.value))))} />
          </label>
          <button className="btn btn-primary" disabled={busy || source.list.length < 2} onClick={make}>{busy && <Spinner className="mr-2 size-4" />}{t.teams.make}</button>
        </NameListPanel>
        <div className="grid content-start gap-4 sm:grid-cols-2">
          {busy && <Loader />}
          {!busy && !teams.length && <StartCard className="sm:col-span-2" label={t.teams.make} disabled={source.list.length < 2} onClick={make} />}
          {teams.map((team, i) => (
            <div key={i} className="card">
              <h2 className="text-xl font-bold">{t.teams.team(i + 1)}</h2>
              <ul>{team.map((name, j) => <li key={j}>{name}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </Page>
  )
}
