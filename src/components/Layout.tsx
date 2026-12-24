import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useI18n } from '../i18n'
import { useStored } from '../lib/store'
import Header from './Header'
import { Toaster } from './ui/toast'

export default function Layout() {
  const { t } = useI18n()
  const [dark, setDark] = useStored('wp:dark', matchMedia('(prefers-color-scheme: dark)').matches)
  const { pathname } = useLocation()

  useEffect(() => { document.documentElement.classList.toggle('dark', dark) }, [dark])
  useEffect(() => { scrollTo(0, 0) }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <Header dark={dark} onToggleDark={() => setDark(!dark)} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16"><Outlet /></main>
      <footer className="bg-ink px-4 py-8 text-cream">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 text-base">
          <p>Kdmv · {t.footer}</p>
          <nav className="flex flex-wrap gap-4">
            <Link to="/how-to-use">{t.nav.howTo}</Link>
            <Link to="/faq">{t.nav.faq}</Link>
            <Link to="/about">{t.nav.about}</Link>
            <Link to="/privacy">{t.nav.privacy}</Link>
            <Link to="/terms">{t.nav.terms}</Link>
          </nav>
        </div>
      </footer>
      <Toaster />
    </div>
  )
}
