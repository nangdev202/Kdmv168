import { useI18n } from '../i18n'
import { DEFAULT_OPTIONS, type SpinOptions } from '../lib/options'

export default function MoreOptions({ value, disabled, onChange }: { value: SpinOptions; disabled: boolean; onChange: (value: SpinOptions) => void }) {
  const { t } = useI18n()
  const o = t.options
  const set = (patch: Partial<SpinOptions>) => onChange({ ...value, ...patch })

  return (
    <details className="rounded-2xl border-2 border-ink/10 dark:border-cream/15">
      <summary className="cursor-pointer px-3 py-2 font-semibold">{o.title}</summary>
      <fieldset disabled={disabled} className="grid gap-3 border-t-2 border-ink/10 p-3 dark:border-cream/15">
        <label className="grid gap-1 font-semibold">{o.direction}
          <select className="field" value={value.direction} onChange={(e) => set({ direction: e.target.value as SpinOptions['direction'] })}>
            <option value="cw">{o.cw}</option>
            <option value="ccw">{o.ccw}</option>
          </select>
        </label>
        <label className="grid gap-1 font-semibold">{o.textSize}
          <select className="field" value={value.textSize} onChange={(e) => set({ textSize: e.target.value as SpinOptions['textSize'] })}>
            {(['small', 'medium', 'large'] as const).map((size) => <option key={size} value={size}>{o[size]}</option>)}
          </select>
        </label>
        <label className="grid gap-1 font-semibold">{o.buttonText}
          <input className="field" maxLength={8} value={value.buttonText} placeholder={t.studio.spin} onChange={(e) => set({ buttonText: e.target.value })} />
        </label>
        <label className="flex items-center gap-2 font-semibold">
          <input type="checkbox" className="size-4 accent-tangerine" checked={value.popup} onChange={(e) => set({ popup: e.target.checked })} /> {o.popup}
        </label>
        <label className="grid gap-1 font-semibold">{o.autoClose}
          <select className="field" value={value.autoClose} disabled={!value.popup} onChange={(e) => set({ autoClose: Number(e.target.value) })}>
            {[0, 3, 5, 10].map((s) => <option key={s} value={s}>{s ? o.seconds(s) : o.never}</option>)}
          </select>
        </label>
        {(['mysteryWheel', 'mysteryResult', 'readAloud'] as const).map((key) => (
          <label key={key} className="flex items-center gap-2 font-semibold">
            <input type="checkbox" className="size-4 accent-tangerine" checked={value[key]} onChange={(e) => set({ [key]: e.target.checked })} /> {o[key]}
          </label>
        ))}
        <button type="button" className="btn" onClick={() => onChange(DEFAULT_OPTIONS)}>{o.reset}</button>
      </fieldset>
    </details>
  )
}
