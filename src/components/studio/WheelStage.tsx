import { useEffect, useRef, useState, type RefObject } from 'react'
import { useNavigate } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { downloadWheelPicture } from '../../lib/picture'
import { findByName, readSaved, saveWheel, writeSaved } from '../../lib/saved'
import { toast } from '../ui/toast'
import type { Entry } from '../../lib/wheel'
import SpinButton from '../SpinButton'
import Wheel from '../Wheel'

interface Props {
  title: string
  onTitle: (title: string) => void
  entries: Entry[]
  colors: string[]
  fills?: Record<string, string>
  textScale: number
  buttonText: string
  mystery: boolean
  /** Set while the winner under the wheel is still hidden. */
  onReveal?: () => void
  rotation: number
  spinning: boolean
  onSpin: () => void
  pointer: RefObject<HTMLDivElement | null>
  /** The winner, shown under the wheel when the popup is turned off. */
  inline: string
  /** Text to keep under "My wheels"; leave out for a wheel that is already saved. */
  saveText?: string
}

/** The wheel itself with its title, result line and the buttons under it. */
export default function WheelStage({ title, onTitle, entries, colors, fills, textScale, buttonText, mystery, onReveal, rotation, spinning, onSpin, pointer, inline, saveText }: Props) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const [fullscreen, setFullscreen] = useState(false)
  const stage = useRef<HTMLElement>(null)
  const idle = !spinning && entries.length > 0

  useEffect(() => {
    const change = () => setFullscreen(document.fullscreenElement === stage.current)
    document.addEventListener('fullscreenchange', change)
    return () => document.removeEventListener('fullscreenchange', change)
  }, [])

  const toggleFullscreen = () =>
    (fullscreen ? document.exitFullscreen() : stage.current?.requestFullscreen())?.catch(() => {})

  const picture = () => {
    const canvas = stage.current?.querySelector('canvas')
    if (canvas) downloadWheelPicture(canvas, rotation, title, 'kdmv-wheel')
  }

  const save = (text: string) => {
    const name = (title.trim() || prompt(t.saved.namePrompt)?.trim()) ?? ''
    if (!name) return
    const list = readSaved()
    const replaced = findByName(list, name)
    writeSaved(saveWheel(list, name, text))
    if (replaced) toast.add({ title: t.toast.replaced(name), type: 'success', timeout: 8000, actionProps: { children: t.remove.undo, onClick: () => writeSaved(list) } })
    else toast.add({ title: t.saved.done(name), type: 'success', timeout: 8000, actionProps: { children: t.saved.title, onClick: () => navigate('/my-wheels') } })
  }

  return (
    <section ref={stage} className={`card flex flex-col items-center gap-5 ${fullscreen ? 'justify-center overflow-auto rounded-none bg-cream dark:bg-night' : ''}`}>
      <input className="w-full max-w-xl rounded-2xl bg-transparent px-3 py-1 text-center font-display text-lg font-bold text-ellipsis outline-none sm:text-2xl dark:text-cream placeholder:opacity-40 focus:bg-ink/5 dark:focus:bg-cream/10"
        value={title} maxLength={80} onChange={(e) => onTitle(e.target.value)} placeholder={t.studio.titlePlaceholder} aria-label={t.studio.titlePlaceholder} />
      <div className={`relative w-full ${fullscreen ? 'max-w-[72vmin]' : 'max-w-[clamp(18rem,calc(100dvh-17rem),36rem)]'}`}>
        <div className="aspect-square overflow-hidden rounded-full">
          <Wheel mystery={mystery} scale={textScale} label={t.studio.wheelLabel(entries.length)} entries={entries} colors={colors} fills={fills} rotation={rotation} />
        </div>
        <div ref={pointer} aria-hidden className="absolute origin-top -top-2 left-1/2 h-12 w-9 -translate-x-1/2 bg-ink [clip-path:polygon(0_0,100%_0,50%_100%)] dark:bg-cream" />
        <SpinButton label={buttonText.trim() || t.studio.spin} disabled={spinning || entries.length < 2} onClick={onSpin} />
      </div>
      <p aria-live="polite" className={`winner max-w-full text-center font-display leading-[1.3] font-extrabold break-words empty:hidden ${inline.length > 18 ? 'text-4xl sm:text-5xl' : 'text-6xl sm:text-8xl'}`}>{inline}</p>
      {onReveal && <button className="btn btn-primary" onClick={onReveal}>{t.result.reveal}</button>}
      <p className="text-base opacity-80">{entries.length < 2 ? t.studio.needTwo : t.studio.hint}</p>
      <div className="flex flex-wrap justify-center gap-2">
        {document.fullscreenEnabled && (
          <button className="btn" onClick={toggleFullscreen}>{fullscreen ? t.studio.exitFullscreen : t.studio.fullscreen}</button>
        )}
        <button className="btn" disabled={!idle} onClick={picture}>{t.studio.picture}</button>
        {saveText !== undefined && <button className="btn" disabled={!idle} onClick={() => save(saveText)}>{t.saved.save}</button>}
      </div>
    </section>
  )
}
