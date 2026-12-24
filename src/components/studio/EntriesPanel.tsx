import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useI18n } from '../../i18n'
import { toast } from '../ui/toast'
import QrDialog from '../QrDialog'
import { dedupeLines, shuffle } from '../../lib/wheel'

interface Props {
  id: string
  text: string
  count: number
  disabled: boolean
  onEdit: (text: string) => void
  /** Puts the default entries back; leave out when there are none. */
  onReset?: () => void
  shareUrl: () => string
  children?: ReactNode
}

export default function EntriesPanel({ id, text, count, disabled, onEdit, onReset, shareUrl, children }: Props) {
  const { t, lang } = useI18n()
  const lines = () => text.split('\n').filter((l) => l.trim())
  const [qr, setQr] = useState<string | null>(null)
  const unique = dedupeLines(text)
  const repeats = lines().length - (unique ? unique.split('\n').length : 0)

  // Undo is only safe while the list is still as the clean-up left it.
  const cleaned = useRef<string | null>(null)
  useEffect(() => { if (cleaned.current !== null && text !== cleaned.current) toast.close('dedupe') }, [text])
  useEffect(() => { if (disabled) toast.close('dedupe') }, [disabled])

  const dedupe = () => {
    const before = text
    cleaned.current = unique
    onEdit(unique)
    toast.add({ id: 'dedupe', title: t.remove.done(repeats), type: 'success', timeout: 8000, actionProps: { children: t.remove.undo, onClick: () => onEdit(before) } })
  }

  const showQr = async () => {
    try {
      const { toDataURL } = await import('qrcode')
      setQr(await toDataURL(shareUrl(), { width: 640, margin: 2 }))
    } catch {
      // A QR code only holds about 2,900 characters.
      toast.add({ title: t.qr.tooLong, type: 'error' })
    }
  }

  const share = async () => {
    const url = shareUrl()
    try {
      await navigator.clipboard.writeText(url)
      toast.add({ id: 'copied', title: t.toast.linkCopied, type: 'success' })
    } catch {
      prompt(t.studio.copyPrompt, url)
    }
  }

  return (
    <div className="card flex flex-col gap-3">
      <label className="flex justify-between font-display font-bold" htmlFor={`${id}-entries`}>
        {t.studio.entries} <span className="opacity-80">{count}</span>
      </label>
      <textarea id={`${id}-entries`} className="field h-56 resize-y" value={text} disabled={disabled}
        onChange={(e) => onEdit(e.target.value)} placeholder={t.studio.placeholder} />
      <p className="text-sm opacity-80">{t.studio.tip}</p>
      <div className="flex flex-wrap gap-2">
        <button className="btn" disabled={disabled} onClick={() => onEdit(shuffle(lines()).join('\n'))}>{t.studio.shuffle}</button>
        <button className="btn" disabled={disabled} onClick={() => onEdit(lines().sort((a, b) => a.localeCompare(b, lang, { numeric: true })).join('\n'))}>{t.studio.sort}</button>
        {onReset && <button className="btn" disabled={disabled} onClick={onReset}>{t.studio.reset}</button>}
        <button className="btn" disabled={disabled} onClick={() => onEdit('')}>{t.studio.clear}</button>
        <button className="btn" onClick={share}>{t.studio.share}</button>
        <button className="btn" onClick={showQr}>{t.qr.button}</button>
        {repeats > 0 && <button className="btn" disabled={disabled} onClick={dedupe}>{t.studio.dedupe(repeats)}</button>}
      </div>
      {children}
      {qr && <QrDialog image={qr} onClose={() => setQr(null)} />}
    </div>
  )
}
