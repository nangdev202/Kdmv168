import { useI18n } from '../i18n'
import { CELEBRATIONS, TICKS, WINS, setFx, sfx, useFx, type FxSettings } from '../lib/fx'

export default function SoundSettings() {
  const { t } = useI18n()
  const fx = useFx()
  const s = t.sound

  const choice = <K extends 'tick' | 'win' | 'celebration'>(key: K, label: string, options: readonly FxSettings[K][], preview?: () => void) => (
    <label className="grid gap-1 font-semibold">{label}
      <select className="field" value={fx[key]} onChange={(e) => { setFx({ [key]: e.target.value }); preview?.() }}>
        {options.map((option) => <option key={option} value={option}>{s.options[option]}</option>)}
      </select>
    </label>
  )

  return (
    <div className="grid gap-3 p-2 text-base">
      <label className="flex items-center justify-between font-bold">{s.sound}
        <input type="checkbox" checked={fx.on} onChange={(e) => setFx({ on: e.target.checked })} className="size-5 accent-tangerine" />
      </label>
      <label className="grid gap-1 font-semibold">{s.volume}: {fx.volume}%
        <input type="range" min={0} max={100} step={5} value={fx.volume} disabled={!fx.on} className="accent-tangerine"
          onChange={(e) => { setFx({ volume: Number(e.target.value) }); sfx.tick() }} />
      </label>
      {choice('tick', s.tick, TICKS, sfx.tick)}
      {choice('win', s.win, WINS, sfx.win)}
      <button className="btn" disabled={!fx.on} onClick={sfx.win}>{s.test}</button>
      {choice('celebration', s.celebration, CELEBRATIONS)}
      {'vibrate' in navigator && (
        <label className="flex items-center justify-between font-semibold">{s.vibrate}
          <input type="checkbox" checked={fx.vibrate} onChange={(e) => setFx({ vibrate: e.target.checked })} className="size-5 accent-tangerine" />
        </label>
      )}
    </div>
  )
}
