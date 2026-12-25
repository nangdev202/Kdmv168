import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { findByName, readSaved, saveWheel, writeSaved, type SavedWheel } from '../../lib/saved'
import { parseEntries } from '../../lib/wheel'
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

  return (
    <div role="toolbar" aria-label={t.file.label} className="flex flex-wrap justify-center gap-2 lg:col-start-2 lg:gap-1">
      {onNew && <button className="btn" disabled={disabled || !text} onClick={clear}>{t.file.new}</button>}
      <button className="btn" disabled={disabled} onClick={() => setOpening(readSaved())}>{t.file.open}</button>
      {!autosaved && <button className="btn" disabled={disabled || empty} onClick={() => save(false)}>{t.saved.save}</button>}
      <button className="btn" disabled={disabled || empty} onClick={() => save(true)}>{t.file.saveAs}</button>
      <button className="btn" disabled={disabled} onClick={onSettings}>{t.file.settings}</button>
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
    </div>
  )
}
