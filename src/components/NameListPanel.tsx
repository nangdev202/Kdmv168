import type { ReactNode } from 'react'
import { useI18n } from '../i18n'
import { useStored } from '../lib/store'
import { parseEntries, removeEntries } from '../lib/wheel'
import ImportPanel from './ImportPanel'
import RemoveList from './RemoveList'

/** A stored list of names, shared by the tools that don't use a wheel. */
export function useNames(key: string) {
  const { t } = useI18n()
  const [stored, setNames] = useStored<string | null>(`wp:${key}:text`, null)
  const names = stored ?? t.defaults.names.join('\n')
  return { key, names, setNames, list: parseEntries(names).map((e) => e.label) }
}

interface Props {
  source: ReturnType<typeof useNames>
  /** Called whenever an earlier result no longer matches the list. */
  onListChange: () => void
  /** The tool's own controls, shown right under the names. */
  children: ReactNode
  footer?: ReactNode
}

export default function NameListPanel({ source: { key, names, setNames, list }, onListChange, children, footer }: Props) {
  const { t } = useI18n()
  const replace = (next: string) => {
    setNames(next)
    onListChange()
  }

  return (
    <div className="card flex flex-col gap-3">
      <label className="grid gap-1 font-semibold">{t.teams.names(list.length)}
        <textarea className="field h-56" value={names} onChange={(e) => setNames(e.target.value)} />
      </label>
      {children}
      <RemoveList labels={list} onRemove={(ticked) => {
        replace(removeEntries(names, ticked))
        return () => replace(names)
      }} />
      <ImportPanel id={key} onImport={(incoming, append) => {
        // These tools have no weights, so drop any "*3" suffix.
        const imported = incoming.map((line) => line.replace(/\s+\*\d+(\.\d+)?$/, ''))
        replace([...(append ? list : []), ...imported].join('\n'))
      }} />
      {footer}
    </div>
  )
}
