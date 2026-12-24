import { useI18n } from '../i18n'
import Page from './Page'

function Article({ page, title }: { page: 'howTo' | 'faq' | 'about' | 'privacy' | 'terms'; title: 'howTo' | 'faq' | 'about' | 'privacy' | 'terms' }) {
  const { t } = useI18n()
  return (
    <Page title={t.nav[title]}>
      <div className="card mx-auto max-w-2xl space-y-6">
        {t[page].map(([heading, body]) => (
          <section key={heading}>
            <h2 className="text-xl font-bold">{heading}</h2>
            <p className="mt-1 opacity-80">{body}</p>
          </section>
        ))}
      </div>
    </Page>
  )
}

export const HowTo = () => <Article page="howTo" title="howTo" />
export const Faq = () => <Article page="faq" title="faq" />
export const About = () => <Article page="about" title="about" />
export const Privacy = () => <Article page="privacy" title="privacy" />
export const Terms = () => <Article page="terms" title="terms" />
