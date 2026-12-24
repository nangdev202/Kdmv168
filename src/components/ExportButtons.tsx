import { useState } from 'react'
import { useI18n } from '../i18n'
import { downloadCsv, downloadXlsx, type NamedTable } from '../lib/files'
import { toTsv } from '../lib/table'

/** CSV and clipboard carry the first table; Excel gets one tab per table. */
export default function ExportButtons({ fileName, tables }: { fileName: string; tables: NamedTable[] }) {
  const { t } = useI18n()
  const [status, setStatus] = useState('')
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
      <div className="flex flex-wrap gap-2">
        <button className="btn" disabled={empty} onClick={() => run(() => downloadXlsx(fileName, tables))}>{t.data.excel}</button>
        <button className="btn" disabled={empty} onClick={() => run(() => downloadCsv(fileName, tables[0].rows))}>CSV</button>
        <button className="btn" disabled={empty} onClick={() => run(() => navigator.clipboard.writeText(toTsv(tables[0].rows)), t.data.pasteHint)}>{t.data.copy}</button>
      </div>
      {status && <p role="status" className="text-xs opacity-70">{status}</p>}
    </div>
  )
}
