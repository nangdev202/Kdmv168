import { useEffect, useRef, useState } from 'react'
import Loader from './Loader'
import Spinner from './Spinner'
import { useI18n } from '../i18n'
import { DataError, fetchSheet, readFile, type NamedTable } from '../lib/files'
import { useStored } from '../lib/store'
import { guessColumns, tableToLines, type Columns } from '../lib/table'

interface Connection extends Columns { url: string }

interface Props {
  /** Storage key for the connected sheet. */
  id: string
  disabled?: boolean
  onImport: (lines: string[], append: boolean) => void
}

interface Preview { tables: NamedTable[]; index: number; columns: Columns; url?: string }

export default function ImportPanel({ id, disabled, onImport }: Props) {
  const { t } = useI18n()
  const [connection, setConnection] = useStored<Connection | null>(`wp:${id}:sheet`, null)
  const [url, setUrl] = useState('')
  const [preview, setPreview] = useState<Preview | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null)

  const run = async (task: () => Promise<void>) => {
    setBusy(true)
    setMessage(null)
    try {
      await task()
    } catch (error) {
      setMessage({ text: t.data.errors[error instanceof DataError ? error.code : 'badFile'], error: true })
    } finally {
      setBusy(false)
    }
  }

  const open = (tables: NamedTable[], link?: string) => setPreview({ tables, index: 0, columns: guessColumns(tables[0].rows), url: link })

  const sync = () => run(async () => {
    if (!connection) return
    const lines = tableToLines((await fetchSheet(connection.url)).rows, connection)
    if (!lines.length) throw new DataError('empty')
    onImport(lines, false)
    setMessage({ text: t.data.imported(lines.length) })
  })

  const confirm = (lines: string[], append: boolean) => {
    if (!preview) return
    onImport(lines, append)
    // Appending keeps what's already on the wheel, so a later sync must not replace it.
    if (preview.url && !append) setConnection({ url: preview.url, ...preview.columns })
    setPreview(null)
    setUrl('')
    setMessage({ text: t.data.imported(lines.length) })
  }

  const off = disabled || busy

  return (
    <div className="grid gap-2">
      {busy && <Loader />}
      <label className={`btn ${off ? 'pointer-events-none opacity-40' : ''} focus-within:border-tangerine`}>
        {busy && <Spinner className="mr-2 size-4" />}
        {t.data.file}
        <input type="file" accept=".xlsx,.csv,.tsv,.txt" className="sr-only" disabled={off}
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) run(async () => open(await readFile(file)))
          }} />
      </label>

      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); run(async () => open([await fetchSheet(url)], url.trim())) }}>
        <input type="url" className="field min-w-0 flex-1" value={url} onChange={(e) => setUrl(e.target.value)} placeholder={t.data.linkPlaceholder} aria-label={t.data.linkPlaceholder} />
        <button className="btn gap-2" disabled={off || !url.trim()}>{busy && <Spinner />}{busy ? t.data.loading : t.data.fetch}</button>
      </form>
      <p className="text-sm opacity-80">{t.data.shareHint}</p>

      {connection && (
        <div className="grid gap-2 rounded-2xl border-2 border-lagoon/40 p-3">
          <a href={connection.url} target="_blank" rel="noreferrer" className="truncate font-semibold underline">{t.data.connected}</a>
          <div className="flex gap-2">
            <button className="btn gap-2" disabled={off} onClick={sync}>{busy && <Spinner />}{t.data.sync}</button>
            <button className="btn" disabled={off} onClick={() => setConnection(null)}>{t.data.disconnect}</button>
          </div>
        </div>
      )}

      {message && <p role="status" className={message.error ? 'font-semibold text-tangerine' : 'opacity-80'}>{message.text}</p>}

      {preview && <ImportDialog preview={preview} onChange={setPreview} onCancel={() => setPreview(null)} onConfirm={confirm} />}
    </div>
  )
}

function ImportDialog({ preview, onChange, onCancel, onConfirm }: {
  preview: Preview
  onChange: (preview: Preview) => void
  onCancel: () => void
  onConfirm: (lines: string[], append: boolean) => void
}) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => ref.current?.showModal(), [])
  const { tables, index, columns } = preview
  const rows = tables[index].rows
  const width = rows.reduce((max, row) => Math.max(max, row.length), 0)
  const lines = tableToLines(rows, columns)
  const columnName = (i: number) => (columns.header && rows[0]?.[i]) || t.data.column(i + 1)
  const options = Array.from({ length: width }, (_, i) => <option key={i} value={i}>{columnName(i)}</option>)
  const set = (patch: Partial<Columns>) => onChange({ ...preview, columns: { ...columns, ...patch } })

  return (
    <dialog ref={ref} onClose={onCancel} className="card m-auto w-[min(32rem,calc(100%-2rem))] bg-cream text-ink backdrop:bg-night/70 dark:bg-night dark:text-cream">
      <div className="grid gap-3">
        <h2 className="text-xl font-bold">{t.data.preview}</h2>
        {tables.length > 1 && (
          <label className="grid gap-1 font-semibold">{t.data.tab}
            <select className="field" value={index} onChange={(e) => onChange({ ...preview, index: Number(e.target.value), columns: guessColumns(tables[Number(e.target.value)].rows) })}>
              {tables.map((table, i) => <option key={i} value={i}>{table.name}</option>)}
            </select>
          </label>
        )}
        <label className="grid gap-1 font-semibold">{t.data.labelColumn}
          <select className="field" value={columns.label} onChange={(e) => set({ label: Number(e.target.value) })}>{options}</select>
        </label>
        <label className="grid gap-1 font-semibold">{t.data.weightColumn}
          <select className="field" value={columns.weight ?? ''} onChange={(e) => set({ weight: e.target.value === '' ? null : Number(e.target.value) })}>
            <option value="">{t.data.noWeight}</option>
            {options}
          </select>
        </label>
        <label className="flex items-center gap-2 font-semibold">
          <input type="checkbox" checked={columns.header} onChange={(e) => set({ header: e.target.checked })} /> {t.data.header}
        </label>
        <p className="font-semibold">{t.data.found(lines.length)}</p>
        <ul className="max-h-40 overflow-auto rounded-2xl border-2 border-ink/10 px-3 py-2 dark:border-cream/10">
          {lines.slice(0, 50).map((line, i) => <li key={i} className="truncate">{line}</li>)}
          {lines.length > 50 && <li>…</li>}
        </ul>
        <div className="flex flex-wrap justify-end gap-2">
          <button className="btn" onClick={onCancel}>{t.data.cancel}</button>
          <button className="btn" disabled={!lines.length} onClick={() => onConfirm(lines, true)}>{t.data.append}</button>
          <button className="btn btn-primary" disabled={!lines.length} onClick={() => onConfirm(lines, false)}>{t.data.replace}</button>
        </div>
      </div>
    </dialog>
  )
}
