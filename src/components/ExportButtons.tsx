import { useState } from 'react'
import Loader from './Loader'
import { toast } from './ui/toast'
import Spinner from './Spinner'
import { useI18n } from '../i18n'
import { downloadCsv, downloadXlsx, type NamedTable } from '../lib/files'
import { toTsv } from '../lib/table'

/** CSV and clipboard carry the first table; Excel gets one tab per table. */
export default function ExportButtons({ fileName, tables }: { fileName: string; tables: NamedTable[] }) {
  const { t } = useI18n()
  const [busy, setBusy] = useState(false)
  const empty = tables[0].rows.length < 2

  const run = async (task: () => unknown, done: string = t.toast.downloaded) => {
    try {
      await task()
      toast.add({ title: done, type: 'success' })
    } catch {
      toast.add({ title: t.data.exportFailed, type: 'error' })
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
    </div>
  )
}
