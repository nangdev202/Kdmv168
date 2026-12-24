import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon, { type IconName } from '../components/Icon'
import { useI18n } from '../i18n'
import { TOOLS } from '../tools'
import Page from './Page'

export default function AllTools() {
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const all: { path: string; icon: IconName; name: string; title: string; blurb: string }[] = [
    ...TOOLS.map(({ path, key }) => ({ path, icon: key, ...t.tools[key] })),
    { path: '/my-wheels', icon: 'bookmark', name: t.saved.title, title: t.saved.title, blurb: t.saved.blurb },
  ]
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean)
  const found = all.filter((tool) => {
    const text = `${tool.name} ${tool.title} ${tool.blurb}`.toLocaleLowerCase()
    return words.every((word) => text.includes(word))
  })

  return (
    <Page {...t.directory}>
      <input type="search" className="field mx-auto mb-6 block max-w-xl" value={query} autoFocus
        aria-label={t.directory.search} placeholder={t.directory.search} onChange={(e) => setQuery(e.target.value)} />
      {found.length === 0 && <p role="status" className="text-center opacity-80">{t.directory.none}</p>}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {found.map((tool) => (
          <li key={tool.path} className="grid">
            <Link to={tool.path} className="card flex items-center gap-4 transition hover:-translate-y-0.5 hover:border-tangerine">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-tangerine/15 text-tangerine"><Icon name={tool.icon} className="size-6" /></span>
              <span className="min-w-0">
                <span className="block text-lg font-bold">{tool.title}</span>
                <span className="block text-base opacity-80">{tool.blurb}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Page>
  )
}
