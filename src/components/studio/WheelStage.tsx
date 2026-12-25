import { useEffect, useRef, useState, type RefObject } from 'react'
import { useI18n } from '../../i18n'
import { downloadWheelPicture } from '../../lib/picture'
import type { Entry } from '../../lib/wheel'
import Icon from '../Icon'
import SpinButton from '../SpinButton'
import Wheel from '../Wheel'

interface Props {
  showInputs: boolean
  onToggleInputs: () => void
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
}

/** The wheel itself with its title, result line and the buttons under it. */
export default function WheelStage({ showInputs, onToggleInputs, title, onTitle, entries, colors, fills, textScale, buttonText, mystery, onReveal, rotation, spinning, onSpin, pointer, inline }: Props) {
  const { t } = useI18n()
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
    if (canvas) downloadWheelPicture(canvas, rotation, title, 'nissay-wheel')
  }

  return (
    <section ref={stage} className={`card relative flex flex-col items-center gap-5 lg:col-start-1 lg:row-start-1 lg:min-h-0 lg:gap-2 lg:py-2 ${fullscreen ? 'justify-center overflow-auto rounded-none bg-cream dark:bg-night' : ''}`}>
      {!fullscreen && (
        <button className="btn-icon absolute top-2 right-2 z-10 border border-ink/15 bg-white dark:border-cream/20 dark:bg-night" aria-pressed={!showInputs}
          title={showInputs ? t.inputs.hide : t.inputs.show} aria-label={showInputs ? t.inputs.hide : t.inputs.show} onClick={onToggleInputs}>
          <Icon name={showInputs ? 'panelHide' : 'panelShow'} />
        </button>
      )}
      <input className="w-[calc(100%-5rem)] max-w-xl rounded-2xl bg-transparent px-3 py-1 text-center font-display text-lg font-bold text-ellipsis outline-none sm:text-2xl dark:text-cream placeholder:opacity-40 focus:bg-ink/5 dark:focus:bg-cream/10"
        value={title} maxLength={80} onChange={(e) => onTitle(e.target.value)} placeholder={t.studio.titlePlaceholder} aria-label={t.studio.titlePlaceholder} />
      {/* On wide screens the wheel takes whatever height is left, so the page fits the window. */}
      <div className="w-full lg:grid lg:min-h-0 lg:flex-1 lg:place-items-center lg:[container-type:size]">
        <div className={`relative mx-auto w-full lg:w-[min(100cqw,100cqh)] lg:max-w-none ${fullscreen ? 'max-w-[72vmin]' : 'max-w-[36rem]'}`}>
          <div className="aspect-square overflow-hidden rounded-full shadow-[0_8px_32px_rgb(0_0_0/0.18)] dark:shadow-[0_0_0_4px_rgb(255_247_236/0.12),0_10px_40px_rgb(0_0_0/0.55)]">
            <Wheel mystery={mystery} scale={textScale} label={t.studio.wheelLabel(entries.length)} entries={entries} colors={colors} fills={fills} rotation={rotation} />
          </div>
          <SpinButton pointer={pointer} label={buttonText.trim() || t.studio.spin} disabled={spinning || entries.length < 2} onClick={onSpin} />
        </div>
      </div>
      <p aria-live="polite" className={`winner max-w-full text-center font-display leading-[1.3] font-extrabold break-words empty:hidden ${inline.length > 18 ? 'text-4xl sm:text-5xl' : 'text-6xl sm:text-8xl'}`}>{inline}</p>
      {onReveal && <button className="btn btn-primary" onClick={onReveal}>{t.result.reveal}</button>}
      <p className={`text-base opacity-80 ${entries.length < 2 ? '' : 'lg:hidden'}`}>{entries.length < 2 ? t.studio.needTwo : t.studio.hint}</p>
      {/* Tucked into the corner on wide screens, leaving the height to the wheel. */}
      <div className="flex flex-wrap justify-center gap-2 lg:absolute lg:right-3 lg:bottom-3 lg:flex-col lg:items-end">
        {document.fullscreenEnabled && (
          <button className="btn lg:p-2" title={fullscreen ? t.studio.exitFullscreen : t.studio.fullscreen} onClick={toggleFullscreen}>
            <Icon name="expand" className="hidden size-5 lg:block" /><span className="lg:sr-only">{fullscreen ? t.studio.exitFullscreen : t.studio.fullscreen}</span>
          </button>
        )}
        <button className="btn lg:p-2" title={t.studio.picture} disabled={!idle} onClick={picture}>
          <Icon name="image" className="hidden size-5 lg:block" /><span className="lg:sr-only">{t.studio.picture}</span>
        </button>
      </div>
    </section>
  )
}
