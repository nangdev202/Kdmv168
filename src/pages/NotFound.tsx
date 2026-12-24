import { Link } from 'react-router-dom'
import { useI18n } from '../i18n'
import Page from './Page'

export default function NotFound() {
  const { t } = useI18n()
  return (
    <Page title={t.notFound.title} blurb={t.notFound.blurb}>
      <p className="text-center"><Link to="/" className="btn btn-primary">{t.notFound.back}</Link></p>
    </Page>
  )
}
