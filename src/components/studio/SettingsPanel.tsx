import { useI18n } from '../../i18n'
import type { SpinOptions } from '../../lib/options'
import { PALETTES } from '../../lib/store'
import MoreOptions from '../MoreOptions'

export type Mode = 'normal' | 'elimination' | 'tally'

interface Props {
  disabled: boolean
  mode: Mode
  onMode: (mode: Mode) => void
  palette: string
  onPalette: (palette: string) => void
  custom: string[]
  onCustom: (colors: string[]) => void
  seconds: number
  onSeconds: (seconds: number) => void
  options: SpinOptions
  onOptions: (options: SpinOptions) => void
  removed: number
  onRestore: () => void
}

export default function SettingsPanel(props: Props) {
  const { t } = useI18n()
  const { disabled, mode, palette, custom, seconds, removed } = props

  return (
    <div className="card grid gap-3 text-base">
      <label className="grid gap-1 font-semibold">{t.studio.mode}
        <select className="field" value={mode} disabled={disabled} onChange={(e) => props.onMode(e.target.value as Mode)}>
          <option value="normal">{t.studio.normal}</option>
          <option value="elimination">{t.studio.elimination}</option>
          <option value="tally">{t.studio.tally}</option>
        </select>
      </label>
      <label className="grid gap-1 font-semibold">{t.studio.colours}
        <select className="field" value={palette} onChange={(e) => props.onPalette(e.target.value)}>
          {[...Object.keys(PALETTES), 'Custom'].map((p) => <option key={p} value={p}>{t.palettes[p]}</option>)}
        </select>
      </label>
      {palette === 'Custom' && (
        <div className="flex gap-2">
          {custom.map((color, i) => (
            <input key={i} type="color" value={color} aria-label={`${t.studio.colours} ${i + 1}`} className="h-9 min-w-0 flex-1 cursor-pointer rounded-lg bg-transparent"
              onChange={(e) => props.onCustom(custom.map((c, j) => (j === i ? e.target.value : c)))} />
          ))}
        </div>
      )}
      <label className="grid gap-1 font-semibold">{t.studio.spinTime(seconds)}
        <input type="range" min={2} max={15} value={seconds} onChange={(e) => props.onSeconds(Number(e.target.value))} className="accent-tangerine" />
      </label>
      <MoreOptions value={props.options} disabled={disabled} onChange={props.onOptions} />
      {removed > 0 && <button className="btn" onClick={props.onRestore}>{t.studio.restore(removed)}</button>}
    </div>
  )
}
