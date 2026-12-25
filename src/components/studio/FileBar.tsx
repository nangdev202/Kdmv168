import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { findByName, readSaved, saveWheel, writeSaved, type SavedWheel } from '../../lib/saved'
import { parseEntries } from '../../lib/wheel'
import Icon, { type IconName } from '../Icon'
import Modal from '../Modal'
import { toast } from '../ui/toast'

interface Props {
  title: string
  text: string
  disabled: boolean
  /** Empties the wheel and returns a way back; leave out where the list can't be cleared. */
  onNew?: () => () => void
  /** Set for a wheel that saves itself, so the page holding the list stays up to date. */
  setList?: (list: SavedWheel[]) => void
  onSettings: () => void
  /** True when something outside the toolbar asked for a new wheel. */
  requested: boolean
  onRequestHandled: () => void
}

/** New, open, save and settings for one wheel. */
export default function FileBar({ title, text, disabled, onNew, setList, onSettings, requested, onRequestHandled }: Props) {
  const { t } = useI18n()
  const [opening, setOpening] = useState<SavedWheel[] | null>(null)
  const empty = parseEntries(text).length === 0
  const autosaved = !!setList

  // Undo is only safe while the wheel is still empty.
  const cleared = useRef(false)
  useEffect(() => {
    if (cleared.current && text) toast.close('new')
  }, [text])

  const clear = () => {
    if (!onNew || !text) return
    const undo = onNew()
    cleared.current = true
    toast.add({ id: 'new', title: t.file.cleared, type: 'success', timeout: 8000, actionProps: { children: t.remove.undo, onClick: undo } })
  }

  useEffect(() => {
    if (!requested) return
    // Waits a tick so the toaster is listening when this page has only just opened.
    const timer = setTimeout(() => {
      if (!disabled) clear()
      onRequestHandled()
    })
    return () => clearTimeout(timer)
  }, [requested])

  const save = (ask: boolean) => {
    if (disabled || empty) return
    const name = (!ask && title.trim()) || prompt(t.saved.namePrompt, title.trim())?.trim()
    if (!name) return
    const write = setList ?? writeSaved
    const list = readSaved()
    const replaced = findByName(list, name)
    write(saveWheel(list, name, text))
    toast.add(replaced
      ? { title: t.toast.replaced(name), type: 'success', timeout: 8000, actionProps: { children: t.remove.undo, onClick: () => write(list) } }
      : { title: t.saved.done(name), type: 'success' })
  }

  // Ctrl/⌘ + S saves the wheel instead of the web page.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 's' || !(e.ctrlKey || e.metaKey) || document.querySelector('dialog[open]')) return
      e.preventDefault()
      if (!autosaved) save(false)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  // The header's File menu, which this wheel fills with its own actions.
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  useEffect(() => setSlot(document.getElementById('file-slot')), [])

  const actions: { icon: IconName; label: string; run: () => void; off?: boolean; hide?: boolean }[] = [
    { icon: 'plus', label: t.file.new, run: clear, off: !text, hide: !onNew },
    { icon: 'book', label: t.file.open, run: () => setOpening(readSaved()) },
    { icon: 'bookmark', label: t.saved.save, run: () => save(false), off: empty, hide: autosaved },
    { icon: 'copy', label: t.file.saveAs, run: () => save(true), off: empty },
    { icon: 'settings', label: t.file.settings, run: onSettings },
  ]
  const shown = actions.filter((action) => !action.hide)

  return (
    <>
      {slot && createPortal(shown.map(({ icon, label, run, off }) => (
        <button key={label} type="button" className="menu-row" disabled={disabled || off} onClick={run}>
          <Icon name={icon} className="size-5 text-tangerine" />{label}
        </button>
      )), slot)}
      {/* Smaller screens have no header menu bar, so the same actions stay above the wheel. */}
      <div role="toolbar" aria-label={t.file.label} className="flex flex-wrap justify-center gap-2 lg:hidden">
        {shown.map(({ label, run, off }) => <button key={label} className="btn" disabled={disabled || off} onClick={run}>{label}</button>)}
      </div>
      {opening && (
        <Modal title={t.saved.title} onClose={() => setOpening(null)}>
          {opening.length === 0 && <p>{t.saved.empty}</p>}
          <ul className="grid gap-2">
            {opening.map((wheel) => (
              <li key={wheel.id}>
                <Link to={`/my-wheels/${wheel.id}`} className="btn w-full justify-between gap-3" onClick={() => setOpening(null)}>
                  <span className="truncate">{wheel.name}</span>
                  <span className="opacity-80">{parseEntries(wheel.text).length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </>
  )
}
