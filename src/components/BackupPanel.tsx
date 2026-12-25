import { useEffect, useRef } from 'react'
import { useI18n } from '../i18n'
import { mergeBackup, readBackup, takeSnapshot, toBackup, writeSnapshot, type Snapshot } from '../lib/backup'
import { toast } from './ui/toast'

// Restoring reloads the page, so the way back is parked here until it has loaded.
const UNDO = 'kdmv-restore-undo'

const reloadWith = (data: Snapshot) => {
  writeSnapshot(localStorage, data)
  location.reload()
}

export default function BackupPanel() {
  const { t } = useI18n()
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // Waits a tick so the toaster is listening.
    const timer = setTimeout(() => {
      const before = sessionStorage.getItem(UNDO)
      if (!before) return
      sessionStorage.removeItem(UNDO)
      toast.add({ title: t.backup.restored, type: 'success', timeout: 8000, actionProps: { children: t.remove.undo, onClick: () => reloadWith(JSON.parse(before)) } })
    })
    return () => clearTimeout(timer)
  }, [t])

  const download = () => {
    const url = URL.createObjectURL(new Blob([toBackup(takeSnapshot(localStorage))], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `nissay-backup-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast.add({ title: t.toast.downloaded, type: 'success' })
  }

  const restore = async (file: File) => {
    const backup = file.size <= 5 * 1024 * 1024 ? readBackup(await file.text()) : null
    if (!backup) return toast.add({ title: t.backup.bad, type: 'error' })
    try {
      const before = takeSnapshot(localStorage)
      sessionStorage.setItem(UNDO, JSON.stringify(before))
      reloadWith(mergeBackup(before, backup))
    } catch {
      sessionStorage.removeItem(UNDO)
      toast.add({ title: t.backup.bad, type: 'error' })
    }
  }

  return (
    <div className="card mx-auto mt-6 flex max-w-xl flex-col gap-3 text-base">
      <h2 className="text-xl font-bold">{t.backup.title}</h2>
      <p className="opacity-80">{t.backup.hint}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn" onClick={download}>{t.backup.download}</button>
        <button type="button" className="btn" onClick={() => input.current?.click()}>{t.backup.restore}</button>
      </div>
      <input ref={input} type="file" accept=".json,application/json" className="hidden" aria-label={t.backup.restore}
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) restore(file)
        }} />
    </div>
  )
}
