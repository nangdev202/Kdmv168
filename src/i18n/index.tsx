import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { useStored } from '../lib/store'
import { en, type Messages } from './en'
import { km } from './km'

export type Lang = 'en' | 'km'

const MESSAGES: Record<Lang, Messages> = { en, km }
const Context = createContext<{ lang: Lang; t: Messages; setLang: (lang: Lang) => void } | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [stored, setLang] = useStored<Lang>('wp:lang', navigator.language.startsWith('km') ? 'km' : 'en')
  const lang: Lang = stored === 'km' ? 'km' : 'en'
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  return <Context value={{ lang, t: MESSAGES[lang], setLang }}>{children}</Context>
}

export function useI18n() {
  const value = useContext(Context)
  if (!value) throw new Error('useI18n needs I18nProvider')
  return value
}
