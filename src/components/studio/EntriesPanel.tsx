import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useI18n } from '../../i18n'
import type { SpinOptions } from '../../lib/options'
import { useStored } from '../../lib/store'
import { dedupeLines, formatRow, parseRow, shuffle, type Row } from '../../lib/wheel'
import Icon, { type IconName } from '../Icon'
import QrDialog from '../QrDialog'
import { toast } from '../ui/toast'

interface Props {
  id: string
  text: string
  count: number
  disabled: boolean
  onEdit: (text: string) => void
  /** Puts the default entries back; leave out when there are none. */
  onReset?: () => void
  shareUrl: () => string
  /** The wheel's colours, shown beside rows that haven't chosen their own. */
  colors: string[]
  options: SpinOptions
  onOptions: (options: SpinOptions) => void
}

const SIZES = ['small', 'medium', 'large'] as const

/** The entries as one row each, with a plain-text view for typing or pasting a whole list. */
export default function EntriesPanel({ id, text, count, disabled, onEdit, onReset, shareUrl, colors, options, onOptions }: Props) {
  const { t, lang } = useI18n()
  const s = t.inputs
  const lines = text === '' ? [] : text.split('\n')
  const rows = lines.map(parseRow)
  const [columns, setColumns] = useStored('wp:columns', { weight: false, color: false })
  const [asText, setAsText] = useStored('wp:asText', false)
  const [draft, setDraft] = useState('')
  const [picked, setPicked] = useState<Set<number> | null>(null)
  const [search, setSearch] = useState<string | null>(null)
  const [menu, setMenu] = useState(false)
  const [qr, setQr] = useState<string | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menu) return
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !menuRef.current?.contains(e.target as Node)) setMenu(false)
    }
    addEventListener('pointerdown', close)
    addEventListener('keydown', close)
    return () => {
      removeEventListener('pointerdown', close)
      removeEventListener('keydown', close)
    }
  }, [menu])

  // Undo is only safe while the list is still as the change left it.
  const changed = useRef<string | null>(null)
  useEffect(() => { if (changed.current !== null && text !== changed.current) toast.close('bulk') }, [text])
  useEffect(() => { if (disabled) toast.close('bulk') }, [disabled])

  /** A change to many rows at once, which can be undone. */
  const bulk = (next: string[], message: string) => {
    const before = text
    changed.current = next.join('\n')
    setPicked(picked && new Set())
    onEdit(changed.current)
    toast.add({ id: 'bulk', title: message, type: 'success', timeout: 8000, actionProps: { children: t.remove.undo, onClick: () => onEdit(before) } })
  }

  const save = (next: string[]) => onEdit(next.join('\n'))
  const update = (i: number, patch: Partial<Row>) => save(lines.map((line, j) => (j === i ? formatRow({ ...parseRow(line), ...patch }) : line)))
  const add = () => {
    const added = draft.split('\n').map((l) => l.trim()).filter(Boolean)
    if (!added.length) return
    save([...lines, ...added])
    setDraft('')
  }
  const move = (i: number, by: number) => {
    const next = [...lines]
    ;[next[i], next[i + by]] = [next[i + by], next[i]]
    save(next)
  }

  const blank = rows.filter((row) => !row.label.trim()).length
  const unique = dedupeLines(text)
  const repeats = lines.length - blank - (unique ? unique.split('\n').length : 0)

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

  const tool = (icon: IconName, label: string, onClick: () => void, pressed?: boolean, off = disabled) => (
    <button type="button" className={`btn-icon ${pressed ? 'bg-ink text-cream dark:bg-cream dark:text-ink' : ''}`} title={label} aria-label={label}
      aria-pressed={pressed} disabled={off} onClick={onClick}>
      <Icon name={icon} />
    </button>
  )
  const item = (icon: IconName, label: ReactNode, onClick: () => void, off = disabled) => (
    <button type="button" className="menu-row" disabled={off} onClick={() => { setMenu(false); onClick() }}>
      <Icon name={icon} className="size-5 text-tangerine" />{label}
    </button>
  )
  const toggle = (key: 'weight' | 'color', label: string) => (
    <label className="flex cursor-pointer items-center gap-2 border border-ink/15 px-3 py-1 dark:border-cream/20">
      <input type="checkbox" className="size-4 accent-tangerine" checked={columns[key]} onChange={(e) => setColumns({ ...columns, [key]: e.target.checked })} />{label}
    </label>
  )

  const query = search?.trim().toLocaleLowerCase() ?? ''
  const pick = (i: number) => {
    const next = new Set(picked)
    if (!next.delete(i)) next.add(i)
    setPicked(next)
  }
  const pickedAll = !!picked && picked.size === rows.length
  let onWheel = -1

  return (
    <div className="card flex flex-col gap-2 text-base">
      <div className="flex items-center gap-1">
        <h2 className="mr-auto flex items-center gap-2 text-xl font-extrabold uppercase">
          {t.studio.entries}<span className="border border-ink/25 px-1.5 text-sm dark:border-cream/30">{count}</span>
        </h2>
        {!asText && tool('check', s.select, () => setPicked(picked ? null : new Set()), !!picked)}
        {tool('random', t.studio.shuffle, () => { setPicked(null); save(shuffle(lines)) }, undefined, disabled || lines.length < 2)}
        {tool('letters', s.textSize(t.options[options.textSize]), () => onOptions({ ...options, textSize: SIZES[(SIZES.indexOf(options.textSize) + 1) % SIZES.length] }))}
        <div ref={menuRef} className="relative">
          {tool('more', s.more, () => setMenu(!menu), undefined, false)}
          {menu && (
            <div className="menu-pop absolute top-full right-0 z-20 w-64 border border-ink/15 bg-white py-1 shadow-xl dark:border-cream/15 dark:bg-[#231a3a]">
              {item('search', s.search, () => { setAsText(false); setSearch('') })}
              {item('wheel', options.mysteryWheel ? s.mysteryWheelOff : s.mysteryWheel, () => onOptions({ ...options, mysteryWheel: !options.mysteryWheel }))}
              {item('question', options.mysteryResult ? s.mysteryResultOff : s.mysteryResult, () => onOptions({ ...options, mysteryResult: !options.mysteryResult }))}
              {item('order', s.sort, () => { setPicked(null); save([...lines].sort((a, b) => a.localeCompare(b, lang, { numeric: true }))) })}
              {item('letters', asText ? s.asRows : s.asText, () => { setPicked(null); setSearch(null); setAsText(!asText) }, false)}
              {item('link', t.studio.share, share, false)}
              {item('qr', t.qr.button, showQr, false)}
              {repeats > 0 && item('close', t.studio.dedupe(repeats), () => bulk(unique.split('\n'), t.remove.done(repeats)))}
              {item('close', s.deleteEmpty(blank), () => save(lines.filter((_, i) => rows[i].label.trim())), disabled || !blank)}
              {onReset && item('random', t.studio.reset, () => { setPicked(null); onReset() })}
              {item('trash', s.removeAll, () => bulk([], t.remove.done(lines.length)), disabled || !lines.length)}
            </div>
          )}
        </div>
      </div>

      {asText ? (
        <>
          <textarea id={`${id}-entries`} aria-label={t.studio.entries} className="field h-64 resize-y" value={text} disabled={disabled}
            onChange={(e) => onEdit(e.target.value)} placeholder={t.studio.placeholder} />
          <p className="text-sm opacity-80">{t.studio.tip}</p>
          <button type="button" className="btn" onClick={() => setAsText(false)}>{s.asRows}</button>
        </>
      ) : (
        <>
          <form className="flex bg-ink/5 dark:bg-cream/10" onSubmit={(e) => { e.preventDefault(); add() }}>
            <textarea id={`${id}-entries`} rows={Math.min(5, draft.split('\n').length)} className="min-w-0 flex-1 resize-none bg-transparent px-3 py-2 outline-none focus:bg-ink/5 dark:focus:bg-cream/5"
              value={draft} disabled={disabled} placeholder={s.add} aria-label={s.add} onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                // Enter adds; Shift+Enter starts another line. Ctrl/⌘+Enter is left to spin the wheel.
                if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.metaKey || e.nativeEvent.isComposing) return
                e.preventDefault()
                add()
              }} />
            <button className="btn-icon self-stretch" title={t.score.add} aria-label={t.score.add} disabled={disabled || !draft.trim()}><Icon name="plus" /></button>
          </form>

          <div className="flex flex-wrap gap-2 text-sm font-semibold">
            {toggle('weight', t.data.weightHeader)}
            {toggle('color', s.colour)}
          </div>

          {search !== null && (
            <div className="flex">
              <input autoFocus className="field min-w-0 flex-1" value={search} placeholder={s.search} aria-label={s.search} onChange={(e) => setSearch(e.target.value)} />
              {tool('close', t.qr.close, () => setSearch(null), undefined, false)}
            </div>
          )}

          {picked && (
            <div className="flex items-center gap-1 border-y border-dashed border-ink/30 py-1 dark:border-cream/30">
              <label className="mr-auto flex cursor-pointer items-center gap-2 px-1 font-semibold">
                <input type="checkbox" className="size-4 accent-tangerine" checked={pickedAll && rows.length > 0}
                  onChange={() => setPicked(new Set(pickedAll ? [] : rows.map((_, i) => i)))} />{s.selected(picked.size)}
              </label>
              {tool('eye', s.hideShow, () => {
                const off = [...picked].some((i) => !rows[i]?.off)
                save(lines.map((line, i) => (picked.has(i) ? formatRow({ ...rows[i], off }) : line)))
              }, undefined, disabled || !picked.size)}
              {tool('copy', t.saved.duplicate, () => {
                setPicked(new Set())
                save(lines.flatMap((line, i) => (picked.has(i) ? [line, line] : [line])))
              }, undefined, disabled || !picked.size)}
              {tool('trash', t.saved.remove, () => bulk(lines.filter((_, i) => !picked.has(i)), t.remove.done(picked.size)), undefined, disabled || !picked.size)}
            </div>
          )}

          <ul className="max-h-96 overflow-y-auto">
            {rows.map((row, i) => {
              const shown = !row.off && !!row.label.trim() && row.weight > 0
              if (shown) onWheel++
              if (query && !row.label.toLocaleLowerCase().includes(query)) return null
              const swatch = row.color ?? colors[Math.max(0, onWheel) % colors.length]
              return (
                <li key={i} className="entry-row mb-px flex items-center gap-1">
                  {picked && <input type="checkbox" className="size-4 accent-tangerine" aria-label={row.label} checked={picked.has(i)} onChange={() => pick(i)} />}
                  <input className={`min-w-0 flex-1 bg-ink/5 px-3 py-1.5 outline-none focus:bg-ink/10 dark:bg-cream/5 dark:focus:bg-cream/10 ${row.off ? 'line-through opacity-50' : ''}`}
                    value={row.label} disabled={disabled} aria-label={s.entry(i + 1)} onChange={(e) => update(i, { label: e.target.value })} />
                  {columns.weight && (
                    <input type="number" min={0} step="any" className="w-16 bg-ink/5 px-2 py-1.5 outline-none dark:bg-cream/5" value={row.weight} disabled={disabled}
                      aria-label={`${t.data.weightHeader} ${i + 1}`} onChange={(e) => update(i, { weight: Math.max(0, Number(e.target.value)) })} />
                  )}
                  {columns.color && (
                    <input type="color" className={`h-9 w-9 cursor-pointer bg-transparent ${shown ? '' : 'opacity-30'}`} value={swatch} disabled={disabled}
                      aria-label={`${s.colour} ${i + 1}`} onChange={(e) => update(i, { color: e.target.value })} />
                  )}
                  <input type="checkbox" className="mx-1 size-4 cursor-pointer accent-tangerine" title={s.hideShow} aria-label={`${s.hideShow} ${i + 1}`}
                    checked={!row.off} disabled={disabled} onChange={(e) => update(i, { off: !e.target.checked })} />
                  {!query && (
                    <span className="flex flex-col">
                      <button type="button" className="cursor-pointer px-1 text-[0.6rem] leading-none disabled:opacity-20" aria-label={`${s.up} ${i + 1}`} disabled={disabled || i === 0} onClick={() => move(i, -1)}>▲</button>
                      <button type="button" className="cursor-pointer px-1 text-[0.6rem] leading-none disabled:opacity-20" aria-label={`${s.down} ${i + 1}`} disabled={disabled || i === rows.length - 1} onClick={() => move(i, 1)}>▼</button>
                    </span>
                  )}
                  {tool('close', `${t.saved.remove} ${i + 1}`, () => bulk(lines.filter((_, j) => j !== i), t.toast.removed(row.label)))}
                </li>
              )
            })}
          </ul>
        </>
      )}
      {qr && <QrDialog image={qr} onClose={() => setQr(null)} />}
    </div>
  )
}
