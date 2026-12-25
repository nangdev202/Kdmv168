import { useState } from 'react'
import { useI18n } from '../i18n'
import { CHARACTER_SETS, password, type CharacterSet } from '../lib/generate'
import { useStored } from '../lib/store'
import { toast } from '../components/ui/toast'
import Page from './Page'

const ALL = Object.keys(CHARACTER_SETS) as CharacterSet[]

export default function Password() {
  const { t } = useI18n()
  const [length, setLength] = useStored('wp:password:length', 16)
  const [sets, setSets] = useStored<CharacterSet[]>('wp:password:sets', ALL)
  // Deliberately not stored: a password should not stay behind in the browser.
  const [value, setValue] = useState(() => password(length, sets))

  const make = (nextLength = length, nextSets = sets) => {
    setValue(password(nextLength, nextSets))
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      toast.add({ id: 'copied', title: t.toast.passwordCopied, type: 'success' })
    } catch {
      prompt(t.data.copy, value)
    }
  }

  return (
    <Page {...t.tools.password}>
      <div className="card mx-auto flex max-w-2xl flex-col gap-4">
        <output className="field block min-h-16 text-center font-mono text-2xl font-bold break-all">{value}</output>
        <label className="grid gap-1 font-semibold">{t.password.length(length)}
          <input type="range" min={8} max={48} value={length} className="accent-tangerine"
            onChange={(e) => { const next = Number(e.target.value); setLength(next); make(next) }} />
        </label>
        <div className="grid gap-2 sm:grid-cols-2">
          {ALL.map((set) => (
            <label key={set} className="flex items-center gap-2 font-semibold">
              <input type="checkbox" className="size-4 accent-tangerine" checked={sets.includes(set)}
                onChange={(e) => { const next = e.target.checked ? [...sets, set] : sets.filter((s) => s !== set); setSets(next); make(length, next) }} />
              {t.password[set]}
            </label>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button className="btn btn-primary btn-lg" disabled={!sets.length} onClick={() => make()}>{t.password.generate}</button>
          <button className="btn" disabled={!value} onClick={copy}>{t.password.copy}</button>
        </div>
      </div>
    </Page>
  )
}
