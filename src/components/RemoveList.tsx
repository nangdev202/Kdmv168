import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n'
import { toast } from './ui/toast'

interface Props {
  labels: string[]
  disabled?: boolean
  /** Removes the entries at these positions and returns how to put them back. */
  onRemove: (ticked: Set<number>) => () => void
}

export default function RemoveList({ labels, disabled, onRemove }: Props) {
  const { t } = useI18n()
  const [ticked, setTicked] = useState(new Set<number>())
  // Undo is only safe while the list is still as the removal left it.
  const undo = useRef<{ id: string; after: string | null } | null>(null)
  const snapshot = JSON.stringify(labels)

  useEffect(() => {
    // Ticks are positions, so any change to the list clears them.
    setTicked(new Set())
    const pending = undo.current
    if (!pending) return
    if (pending.after === null) pending.after = snapshot
    else if (pending.after !== snapshot) toast.close(pending.id)
  }, [snapshot])
  useEffect(() => { if (disabled && undo.current) toast.close(undo.current.id) }, [disabled])
  useEffect(() => () => { if (undo.current) toast.close(undo.current.id) }, [])

  const remove = () => {
    const restore = onRemove(ticked)
    const id = toast.add({ title: t.remove.done(ticked.size), type: 'success', timeout: 8000, actionProps: { children: t.remove.undo, onClick: restore } })
    undo.current = { id, after: null }
  }

  const toggle = (i: number) => {
    const next = new Set(ticked)
    if (!next.delete(i)) next.add(i)
    setTicked(next)
  }
  const all = labels.length > 0 && ticked.size === labels.length

  return (
    <div className="grid gap-2 text-base">
      <details className="group rounded-2xl border-2 border-ink/10 dark:border-cream/15">
        <summary className="cursor-pointer px-3 py-2 font-semibold">{t.remove.title}</summary>
        <div className="grid gap-2 border-t-2 border-ink/10 p-3 dark:border-cream/15">
          <label className="flex items-center gap-2 font-semibold">
            <input type="checkbox" className="size-4 accent-tangerine" checked={all} disabled={disabled || !labels.length}
              onChange={() => setTicked(new Set(all ? [] : labels.map((_, i) => i)))} />
            {t.remove.all}
          </label>
          <ul className="max-h-52 overflow-auto">
            {labels.map((label, i) => (
              <li key={i}>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg px-1 py-1 hover:bg-ink/5 dark:hover:bg-cream/10">
                  <input type="checkbox" className="size-4 shrink-0 accent-tangerine" checked={ticked.has(i)} disabled={disabled} onChange={() => toggle(i)} />
                  <span className={`min-w-0 break-words ${ticked.has(i) ? 'line-through opacity-80' : ''}`}>{label}</span>
                </label>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn-primary" disabled={disabled || !ticked.size}
            onClick={remove}>
            {t.remove.button(ticked.size)}
          </button>
        </div>
      </details>
    </div>
  )
}
