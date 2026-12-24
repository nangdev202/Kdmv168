import { useState } from 'react'
import Loader from './Loader'
import Spinner from './Spinner'
import { useI18n } from '../i18n'
import { downloadCsv, downloadXlsx, type NamedTable } from '../lib/files'
import { toTsv } from '../lib/table'

/** CSV and clipboard carry the first table; Excel gets one tab per table. */
export default function ExportButtons({ fileName, tables }: { fileName: string; tables: NamedTable[] }) {
  const { t } = useI18n()
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const empty = tables[0].rows.length < 2

  const run = async (task: () => unknown, done = '') => {
    try {
      await task()
      setStatus(done)
    } catch {
      setStatus(t.data.exportFailed)
    }
  }

  return (
    <div className="grid gap-2">
      {busy && <Loader />}
      <div className="flex flex-wrap gap-2">
        <button className="btn gap-2" disabled={empty || busy} onClick={async () => { setBusy(true); await run(() => downloadXlsx(fileName, tables)); setBusy(false) }}>{busy && <Spinner />}{t.data.excel}</button>
        <button className="btn" disabled={empty} onClick={() => run(() => downloadCsv(fileName, tables[0].rows))}>CSV</button>
        <button className="btn" disabled={empty} onClick={() => run(() => navigator.clipboard.writeText(toTsv(tables[0].rows)), t.data.pasteHint)}>{t.data.copy}</button>
      </div>
      {status && <p role="status" className="text-sm opacity-80">{status}</p>}
    </div>
  )
}
