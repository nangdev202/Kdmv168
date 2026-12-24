import { useState, type ReactNode } from 'react'
import { useI18n } from '../../i18n'
import { shuffle } from '../../lib/wheel'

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
  const [copied, setCopied] = useState(false)
  const lines = () => text.split('\n').filter((l) => l.trim())

  const share = async () => {
    const url = shareUrl()
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      prompt(t.studio.copyPrompt, url)
    }
  }

  return (
    <div className="card flex flex-col gap-3">
      <label className="flex justify-between font-display font-bold" htmlFor={`${id}-entries`}>
        {t.studio.entries} <span className="opacity-60">{count}</span>
      </label>
      <textarea id={`${id}-entries`} className="field h-56 resize-y" value={text} disabled={disabled}
        onChange={(e) => onEdit(e.target.value)} placeholder={t.studio.placeholder} />
      <p className="text-xs opacity-60">{t.studio.tip}</p>
      <div className="flex flex-wrap gap-2">
        <button className="btn" disabled={disabled} onClick={() => onEdit(shuffle(lines()).join('\n'))}>{t.studio.shuffle}</button>
        <button className="btn" disabled={disabled} onClick={() => onEdit(lines().sort((a, b) => a.localeCompare(b, lang, { numeric: true })).join('\n'))}>{t.studio.sort}</button>
        {onReset && <button className="btn" disabled={disabled} onClick={onReset}>{t.studio.reset}</button>}
        <button className="btn" disabled={disabled} onClick={() => onEdit('')}>{t.studio.clear}</button>
        <button className="btn" onClick={share}>{copied ? t.studio.copied : t.studio.share}</button>
      </div>
      {children}
    </div>
  )
}
