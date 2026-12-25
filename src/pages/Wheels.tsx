import { Link, useParams } from 'react-router-dom'
import WheelStudio from '../components/WheelStudio'
import { useI18n } from '../i18n'
import { COLOR_VALUES, TEMPLATE_IDS, XMAS_TEMPLATE_IDS } from '../lib/presets'
import { useStored } from '../lib/store'
import { dateRange, numberRange, parseNumbers } from '../lib/wheel'
import { TOOLS } from '../tools'
import NotFound from './NotFound'
import Page from './Page'

export function Home() {
  const { t } = useI18n()
  return (
    <Page {...t.tools.wheel}>
      <WheelStudio id="custom" defaults={t.defaults.names} />
      <section className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLS.slice(1).map(({ path, key }) => (
          <Link key={path} to={path} className="card transition hover:-translate-y-1 hover:border-tangerine">
            <h2 className="text-xl font-bold">{t.tools[key].title}</h2>
            <p className="mt-1 text-base opacity-80">{t.tools[key].blurb}</p>
          </Link>
        ))}
      </section>
    </Page>
  )
}

export function YesNo() {
  const { t } = useI18n()
  const { yes, no, maybe } = t.defaults
  const [withMaybe, setWithMaybe] = useStored('wp:yesno:withMaybe', false)
  const set = withMaybe ? [yes, no, maybe] : [yes, no]
  return (
    <Page {...t.tools.yesno}>
      <label className="mb-4 flex items-center justify-center gap-2 font-semibold">
        <input type="checkbox" className="size-4 accent-tangerine" checked={withMaybe} onChange={(e) => setWithMaybe(e.target.checked)} /> {t.yesno.maybe}
      </label>
      {/* Each variant keeps its own list, so switching never overwrites an edited one. */}
      <WheelStudio key={String(withMaybe)} id={withMaybe ? 'yesno:maybe' : 'yesno'} defaults={[...set, ...set, ...(withMaybe ? [] : set)]} />
    </Page>
  )
}

export function TruthOrDare({ kind }: { kind: 'truth' | 'dare' }) {
  const { t } = useI18n()
  return (
    <Page {...t.tools.truthdare}>
      <nav className="mb-4 flex justify-center gap-2">
        {(['truth', 'dare'] as const).map((k) => (
          <Link key={k} to={k === 'truth' ? '/truth-or-dare' : '/truth-or-dare/dare'} aria-current={k === kind ? 'page' : undefined}
            className={`btn ${k === kind ? 'btn-primary' : ''}`}>{t.truthdare[k]}</Link>
        ))}
      </nav>
      <WheelStudio key={kind} id={`tod:${kind}`} defaults={t.defaults[kind === 'truth' ? 'truths' : 'dares']} />
    </Page>
  )
}

export function Letters() {
  const { t } = useI18n()
  return <Page {...t.tools.letters}><WheelStudio id="letters" defaults={t.defaults.letters} /></Page>
}

export function Colors() {
  const { t } = useI18n()
  const fills = Object.fromEntries(t.defaults.colors.map((name, i) => [name, COLOR_VALUES[i]]))
  return <Page {...t.tools.colors}><WheelStudio id="colors" defaults={t.defaults.colors} fills={fills} /></Page>
}

export function Numbers() {
  const { t } = useI18n()
  const [range, setRange] = useStored('wp:numbers:range', { from: 1, to: 20, step: 1 })
  const [exclude, setExclude] = useStored('wp:numbers:exclude', '')
  const excluded = parseNumbers(exclude)
  const items = numberRange(range.from, range.to, range.step).filter((n) => !excluded.has(n))
  return (
    <Page {...t.tools.numbers}>
      <div className="card mb-6 grid gap-3 sm:grid-cols-3">
        {(['from', 'to', 'step'] as const).map((key) => (
          <label key={key} className="grid gap-1 font-semibold">{t.numbers[key]}
            <input type="number" className="field" value={range[key]} onChange={(e) => setRange({ ...range, [key]: Number(e.target.value) })} />
          </label>
        ))}
        <label className="grid gap-1 font-semibold sm:col-span-3">{t.numbers.exclude}
          <input className="field" inputMode="decimal" value={exclude} placeholder="4, 13" onChange={(e) => setExclude(e.target.value)} />
        </label>
        <p className="text-sm opacity-80 sm:col-span-3">{t.numbers.limit}</p>
      </div>
      <WheelStudio id="numbers" defaults={items} generated />
    </Page>
  )
}

export function Dates() {
  const { t } = useI18n()
  const iso = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10)
  // Until a date is picked, the range keeps following today.
  const [pickedFrom, setFrom] = useStored<string | null>('wp:dates:from', null)
  const [pickedTo, setTo] = useStored<string | null>('wp:dates:to', null)
  const from = pickedFrom ?? iso(0)
  const to = pickedTo ?? iso(13)
  const [skip, setSkip] = useStored('wp:dates:skip', false)
  return (
    <Page {...t.tools.dates}>
      <div className="card mb-6 grid items-end gap-3 sm:grid-cols-3">
        <label className="grid gap-1 font-semibold">{t.dates.from}<input type="date" className="field" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="grid gap-1 font-semibold">{t.dates.to}<input type="date" className="field" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        <label className="flex items-center gap-2 py-2 font-semibold"><input type="checkbox" checked={skip} onChange={(e) => setSkip(e.target.checked)} /> {t.dates.skip}</label>
      </div>
      <WheelStudio id="dates" defaults={dateRange(from, to, skip)} generated />
    </Page>
  )
}

export function Templates() {
  const { t } = useI18n()
  return (
    <Page title={t.templates.title} blurb={t.templates.blurb}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TEMPLATE_IDS.map((id) => (
          <Link key={id} to={`/templates/${id}`} className="card transition hover:-translate-y-1 hover:border-tangerine">
            <h2 className="text-xl font-bold">{t.templates.list[id].name}</h2>
            <p className="mt-1 text-base opacity-80">{t.templates.list[id].items.join(' · ')}</p>
          </Link>
        ))}
      </div>
    </Page>
  )
}

export function Template() {
  const { t } = useI18n()
  const { id } = useParams()
  const known = [...TEMPLATE_IDS, ...XMAS_TEMPLATE_IDS].find((templateId) => templateId === id)
  if (!known) return <NotFound />
  const template = t.templates.list[known]
  return (
    <Page title={template.name} blurb={t.templates.edit}>
      <WheelStudio key={known} id={`template:${known}`} defaults={template.items} />
    </Page>
  )
}
