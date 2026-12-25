import type { ReactNode } from 'react'
import { useI18n } from '../i18n'
import Page from './Page'

function Article({ page, title, children }: { page: 'howTo' | 'faq' | 'about' | 'privacy' | 'terms'; title: 'howTo' | 'faq' | 'about' | 'privacy' | 'terms'; children?: ReactNode }) {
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
        {children}
      </div>
    </Page>
  )
}

export const HowTo = () => <Article page="howTo" title="howTo" />
export const Faq = () => <Article page="faq" title="faq" />
/** The developer’s own public links, from nang-dev.vercel.app. */
const LINKS: [label: string, href: string][] = [
  ['Portfolio', 'https://nang-dev.vercel.app/'],
  ['GitHub', 'https://github.com/nang-tech101'],
  ['LinkedIn', 'https://www.linkedin.com/in/nang-dev101'],
  ['Telegram', 'https://t.me/nang_tech101'],
  ['Email', 'mailto:nangsam914@gmail.com'],
]

export const About = () => (
  <Article page="about" title="about">
    <div className="flex flex-wrap gap-2">
      {LINKS.map(([label, href]) => <a key={href} className="btn" href={href} target="_blank" rel="noreferrer">{label}</a>)}
    </div>
  </Article>
)
export const Privacy = () => <Article page="privacy" title="privacy" />
export const Terms = () => <Article page="terms" title="terms" />
