import { useState } from 'react'
import ExportButtons from '../components/ExportButtons'
import { useI18n } from '../i18n'
import { sfx } from '../lib/fx'
import { randomNumbers } from '../lib/generate'
import { useStored } from '../lib/store'
import Page from './Page'

export default function RandomNumbers() {
  const { t } = useI18n()
  const [form, setForm] = useStored('wp:random', { min: 1, max: 100, count: 1, unique: true })
  const [numbers, setNumbers] = useState<number[]>([])
  const size = Math.floor(Math.max(form.min, form.max)) - Math.ceil(Math.min(form.min, form.max)) + 1
  const tables = [{ name: t.tools.random.name, rows: [['#', t.random.number], ...numbers.map((n, i) => [String(i + 1), String(n)])] }]

  const generate = () => {
    sfx.shuffle()
    setNumbers(randomNumbers(form.min, form.max, Math.min(1000, Math.floor(form.count)), form.unique))
  }

  return (
    <Page {...t.tools.random}>
      <div className="card mx-auto flex max-w-2xl flex-col gap-4">
        <form className="grid gap-3 sm:grid-cols-3" onSubmit={(e) => { e.preventDefault(); generate() }}>
          {(['min', 'max', 'count'] as const).map((key) => (
            <label key={key} className="grid gap-1 font-semibold">{t.random[key]}
              <input type="number" className="field" value={form[key]} onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) })} />
            </label>
          ))}
          <label className="flex items-center gap-2 font-semibold sm:col-span-3">
            <input type="checkbox" className="size-4 accent-tangerine" checked={form.unique} onChange={(e) => setForm({ ...form, unique: e.target.checked })} /> {t.random.unique}
          </label>
          {form.unique && form.count > size && <p role="status" className="text-base font-semibold text-tangerine sm:col-span-3">{t.random.short(size)}</p>}
          <button className="btn btn-primary btn-lg sm:col-span-3">{t.random.generate}</button>
        </form>
        {numbers.length > 0 && (
          <>
            <ul aria-live="polite" className="flex flex-wrap justify-center gap-3">
              {numbers.map((n, i) => (
                <li key={i} className={`result-pop rounded-2xl bg-sun px-4 py-2 font-display font-extrabold text-ink ${numbers.length === 1 ? 'text-8xl' : 'text-3xl'}`}>{n}</li>
              ))}
            </ul>
            <ExportButtons fileName="nissay-numbers" tables={tables} />
          </>
        )}
      </div>
    </Page>
  )
}
