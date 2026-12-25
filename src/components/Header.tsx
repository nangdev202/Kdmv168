import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useI18n, type Lang } from '../i18n'
import { useFx } from '../lib/fx'
import { setChristmas, useChristmas } from '../lib/season'
import { TEMPLATE_IDS } from '../lib/presets'
import { TOOLS } from '../tools'
import Icon, { type IconName } from './Icon'
import Logo from './Logo'
import SoundSettings from './SoundSettings'
import { toast } from './ui/toast'

interface Item { to: string; label: string; icon: IconName }
interface Group { id: string; label: string; items: Item[]; wide?: boolean }

const TINTS = ['bg-tangerine/15 text-tangerine', 'bg-sun/25 text-amber-700 dark:text-sun', 'bg-lagoon/15 text-teal-700 dark:text-lagoon']
const LANGUAGES: [Lang, string][] = [['en', 'English'], ['km', 'ខ្មែរ']]
const PANEL = 'menu-pop absolute top-full z-40 mt-2 rounded-3xl border-2 border-ink/10 bg-white p-2 shadow-2xl dark:border-cream/10 dark:bg-[#231a3a]'

function useGroups(): Group[] {
  const { t } = useI18n()
  const tools = TOOLS.map(({ path, key }) => ({ to: path, label: t.tools[key].name, icon: key }))
  return [
    { id: 'wheels', label: t.nav.wheels, wide: true, items: [...tools.slice(0, 7), { to: '/my-wheels', label: t.saved.title, icon: 'bookmark' }] },
    { id: 'tools', label: t.nav.more, wide: true, items: [...tools.slice(7), { to: '/tools', label: t.nav.allTools, icon: 'templates' }] },
    {
      id: 'templates', label: t.nav.templates,
      items: [
        ...TEMPLATE_IDS.map((id) => ({ to: `/templates/${id}`, label: t.templates.list[id].name, icon: 'wheel' as const })),
        { to: '/templates', label: t.nav.allTemplates, icon: 'templates' },
      ],
    },
    {
      id: 'help', label: t.nav.help,
      items: (['howTo', 'faq', 'about'] as const).map((key) => ({ to: key === 'howTo' ? '/how-to-use' : `/${key}`, label: t.nav[key], icon: ({ howTo: 'book', faq: 'question', about: 'info' } as const)[key] })),
    },
  ]
}

function MenuLink({ item, index }: { item: Item; index: number }) {
  return (
    <NavLink to={item.to} end className={({ isActive }) =>
      `flex items-center gap-3 rounded-2xl p-2 transition hover:bg-ink/5 dark:hover:bg-cream/10 ${isActive ? 'bg-ink/10 dark:bg-cream/15' : ''}`}>
      <span className={`grid size-9 place-items-center rounded-xl ${TINTS[index % TINTS.length]}`}><Icon name={item.icon} /></span>
      <span className="min-w-0 text-base font-bold">{item.label}</span>
    </NavLink>
  )
}

export default function Header({ dark, onToggleDark }: { dark: boolean; onToggleDark: () => void }) {
  const { t, lang, setLang } = useI18n()
  const groups = useGroups()
  const { pathname } = useLocation()
  const fx = useFx()
  const christmas = useChristmas()
  const [open, setOpen] = useState<string | null>(null)
  const ref = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)

  useEffect(() => setOpen(null), [pathname])
  useEffect(() => {
    if (!open) return
    const outside = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(null) }
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(null)
      trigger.current?.focus()
    }
    addEventListener('pointerdown', outside)
    addEventListener('keydown', escape)
    return () => {
      removeEventListener('pointerdown', outside)
      removeEventListener('keydown', escape)
    }
  }, [open])

  // A native listener, because clicks on the wheel's own buttons don't pass through this component in React.
  const fileMenu = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const menu = fileMenu.current
    const close = (e: Event) => { if ((e.target as Element).closest('a, button')) setOpen(null) }
    menu?.addEventListener('click', close)
    return () => menu?.removeEventListener('click', close)
  }, [])

  const toggle = (id: string, button: HTMLButtonElement) => {
    trigger.current = button
    setOpen(open === id ? null : id)
  }

  const copy = async (value: string, done: string) => {
    setOpen(null)
    try {
      await navigator.clipboard.writeText(value)
      toast.add({ title: done, type: 'success' })
    } catch {
      prompt(t.studio.copyPrompt, value)
    }
  }
  const embed = () =>
    copy(`<iframe src="${location.origin}${pathname}" title="${t.appName}" width="100%" height="800"></iframe>`, t.nav.embedCopied)
  const row = 'flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 text-left text-base font-semibold hover:bg-ink/5 dark:hover:bg-cream/10'
  const rowIcon = 'size-5 text-tangerine'

  /** Close when focus leaves a dropdown by keyboard. */
  const dropdown = (children: ReactNode, className = 'relative') => (
    <div className={className} onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(null) }}>{children}</div>
  )

  const isActive = (group: Group) =>
    group.items.some((item) => item.to === pathname) || (group.id === 'templates' && pathname.startsWith('/templates'))

  return (
    <header ref={ref} className="sticky top-0 z-30 border-b-2 border-ink/5 bg-cream/90 backdrop-blur dark:border-cream/5 dark:bg-night/90">
      <div className="flex items-center gap-1 py-1.5 pr-2 pl-5 lg:gap-0 lg:pl-8">
        <Link to="/" className="mr-auto flex items-center" onClick={() => setOpen(null)}>
          <Logo className="h-7 w-auto sm:h-8" />
        </Link>

        <nav className="relative hidden lg:flex">
          <Link to="/" state={{ newWheel: true }} className="btn-new mr-1 self-center" onClick={() => setOpen(null)}>
            <span className="grid size-5 place-items-center bg-white text-tangerine"><Icon name="plus" className="size-3.5" /></span>{t.file.new}
          </Link>
          {dropdown(
            <>
              <button aria-expanded={open === 'file'} onClick={(e) => toggle('file', e.currentTarget)}
                className={`flex h-8 cursor-pointer items-center gap-1 px-3 text-base font-semibold transition xl:px-4 ${
                  open === 'file' ? 'bg-ink text-cream dark:bg-cream dark:text-ink' : 'hover:bg-ink/10 dark:hover:bg-cream/10'}`}>
                {t.nav.file}
                <Icon name="chevron" className={`size-4 transition ${open === 'file' ? 'rotate-180' : ''}`} />
              </button>
              {/* Always in the page so a wheel can put its actions here, even while closed. */}
              <div ref={fileMenu} hidden={open !== 'file'} className={`${PANEL} left-0 w-56`}>
                <div id="file-slot" className="peer" />
                <div className="peer-[:not(:empty)]:hidden">
                  <Link to="/" state={{ newWheel: true }} className="menu-row"><Icon name="plus" className="size-5 text-tangerine" />{t.file.new}</Link>
                  <Link to="/my-wheels" className="menu-row"><Icon name="book" className="size-5 text-tangerine" />{t.saved.title}</Link>
                </div>
              </div>
            </>,
          )}
          {/* On wide screens Help lives in the ☰ menu at the end. */}
          {groups.filter((group) => group.id !== 'help').map((group) => (
            <div key={group.id}>
              {dropdown(
                <>
                  <button aria-expanded={open === group.id} onClick={(e) => toggle(group.id, e.currentTarget)}
                    className={`flex h-8 cursor-pointer items-center gap-1 px-3 text-base font-semibold transition xl:px-4 ${
                      open === group.id || isActive(group) ? 'bg-ink text-cream dark:bg-cream dark:text-ink' : 'hover:bg-ink/10 dark:hover:bg-cream/10'}`}>
                    {group.label}
                    <Icon name="chevron" className={`size-4 transition ${open === group.id ? 'rotate-180' : ''}`} />
                  </button>
                  {open === group.id && (
                    <div className={`${PANEL} right-0 ${group.wide ? 'grid w-[26rem] grid-cols-2' : 'w-72'}`} onClick={() => setOpen(null)}>
                      {group.items.map((item, i) => <MenuLink key={item.to} item={item} index={i} />)}
                    </div>
                  )}
                </>,
                '',
              )}
            </div>
          ))}
        </nav>

        <button className={`btn-bar px-2.5 max-sm:px-2 py-1 ${christmas ? 'text-tangerine' : ''}`} aria-label={t.xmas.toggle} title={t.xmas.toggle} aria-pressed={christmas} onClick={() => setChristmas(!christmas)}>
          <Icon name="tree" />
        </button>

        {dropdown(
          <>
            <button className="btn-bar px-2.5 max-sm:px-2 py-1" aria-label={t.sound.sound} title={t.sound.sound} aria-expanded={open === 'sound'} onClick={(e) => toggle('sound', e.currentTarget)}>
              <Icon name={fx.on && fx.volume > 0 ? 'speaker' : 'mute'} />
            </button>
            {open === 'sound' && (
              <div className={`${PANEL} inset-x-3 max-h-[calc(100dvh-5rem)] overflow-y-auto sm:left-auto sm:right-0 sm:w-72`}>
                <SoundSettings />
              </div>
            )}
          </>,
          'sm:relative',
        )}

        {dropdown(
          <>
            <button className="btn-bar gap-1.5 text-base max-sm:px-2 py-1" aria-label={t.nav.language} aria-expanded={open === 'lang'} onClick={(e) => toggle('lang', e.currentTarget)}>
              <Icon name="globe" className="size-4" />
              <span className="hidden sm:inline">{LANGUAGES.find(([code]) => code === lang)![1]}</span>
              <Icon name="chevron" className="hidden size-4 sm:block" />
            </button>
            {open === 'lang' && (
              <div className={`${PANEL} right-0 w-44`}>
                {LANGUAGES.map(([code, name]) => (
                  <button key={code} lang={code} aria-pressed={lang === code} onClick={() => { setLang(code); setOpen(null) }}
                    className="flex w-full cursor-pointer items-center justify-between rounded-2xl px-3 py-2 text-base font-bold hover:bg-ink/5 dark:hover:bg-cream/10">
                    {name}
                    {lang === code && <Icon name="check" className="size-4 text-tangerine" />}
                  </button>
                ))}
              </div>
            )}
          </>,
        )}

        <button className="btn-bar px-2.5 py-1 max-sm:px-2 lg:hidden" aria-label={dark ? t.nav.light : t.nav.dark} title={dark ? t.nav.light : t.nav.dark} onClick={onToggleDark}>
          <Icon name={dark ? 'sun' : 'moon'} />
        </button>
        {/* Smaller screens have the full menu below instead. */}
        {dropdown(
          <>
            <button className="btn-bar px-2.5 py-1" aria-label={t.nav.menu} title={t.nav.menu} aria-expanded={open === 'extra'} onClick={(e) => toggle('extra', e.currentTarget)}>
              <Icon name="menu" />
            </button>
            {open === 'extra' && (
              <div className={`${PANEL} right-0 w-64`}>
                <Link to="/my-wheels" className={row} onClick={() => setOpen(null)}><Icon name="bookmark" className={rowIcon} />{t.saved.title}</Link>
                {groups.find((group) => group.id === 'help')!.items.map((item) => (
                  <Link key={item.to} to={item.to} className={row} onClick={() => setOpen(null)}><Icon name={item.icon} className={rowIcon} />{item.label}</Link>
                ))}
                <button className={row} onClick={() => copy(location.origin, t.toast.linkCopied)}><Icon name="link" className={rowIcon} />{t.nav.copySite}</button>
                <button className={row} onClick={embed}><Icon name="code" className={rowIcon} />{t.nav.embed}</button>
                <Link to="/privacy" className={row} onClick={() => setOpen(null)}><Icon name="shield" className={rowIcon} />{t.nav.privacy}</Link>
                <Link to="/terms" className={row} onClick={() => setOpen(null)}><Icon name="check" className={rowIcon} />{t.nav.terms}</Link>
                <button className={row} onClick={() => { onToggleDark(); setOpen(null) }}><Icon name={dark ? 'sun' : 'moon'} className={rowIcon} />{dark ? t.nav.toLight : t.nav.toDark}</button>
              </div>
            )}
          </>,
          'relative max-lg:hidden',
        )}

        <button className="btn-bar px-2.5 lg:hidden max-sm:px-2 py-1" aria-label={t.nav.menu} aria-expanded={open === 'mobile'} onClick={(e) => toggle('mobile', e.currentTarget)}>
          <Icon name={open === 'mobile' ? 'close' : 'menu'} />
        </button>
      </div>

      {christmas && <div aria-hidden className="lights" />}

      {open === 'mobile' && (
        <nav className="menu-pop max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t-2 border-ink/5 px-4 py-3 lg:hidden dark:border-cream/5" onClick={(e) => { if ((e.target as Element).closest('a')) setOpen(null) }}>
          <Link to="/" state={{ newWheel: true }} className="btn-new mb-2 w-full">
            <span className="grid size-5 place-items-center bg-white text-tangerine"><Icon name="plus" className="size-3.5" /></span>{t.file.new}
          </Link>
          {groups.map((group) => (
            <details key={group.id} open={isActive(group) || group.id === 'wheels'} className="group border-b-2 border-ink/5 last:border-0 dark:border-cream/5">
              <summary className="flex cursor-pointer list-none items-center justify-between py-3 font-display text-lg font-bold">
                {group.label}
                <Icon name="chevron" className="size-5 transition group-open:rotate-180" />
              </summary>
              <div className="grid gap-1 pb-3 sm:grid-cols-2">
                {group.items.map((item, i) => <MenuLink key={item.to} item={item} index={i} />)}
              </div>
            </details>
          ))}
        </nav>
      )}
    </header>
  )
}
