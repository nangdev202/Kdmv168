import { Link } from 'react-router-dom'
import { useI18n } from '../i18n'
import { XMAS_TEMPLATE_IDS } from '../lib/presets'
import Page from './Page'

export default function Christmas() {
  const { t } = useI18n()
  const cards = [
    { to: '/secret-santa', title: t.santa.title, text: t.santa.blurb },
    ...XMAS_TEMPLATE_IDS.map((id) => ({ to: `/templates/${id}`, title: t.templates.list[id].name, text: t.templates.list[id].items.join(' · ') })),
    { to: '/draw', title: t.tools.draw.title, text: t.xmas.draw },
    { to: '/teams', title: t.tools.teams.title, text: t.xmas.teams },
  ]
  return (
    <Page title={t.xmas.title} blurb={t.xmas.blurb}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ to, title, text }) => (
          <Link key={to} to={to} className="card transition hover:-translate-y-1 hover:border-tangerine">
            <h2 className="text-xl font-bold">{title}</h2>
            <p className="mt-1 text-base opacity-80">{text}</p>
          </Link>
        ))}
      </div>
    </Page>
  )
}
