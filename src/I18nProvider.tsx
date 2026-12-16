import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { en, I18nContext, initialLang, LANG_STORAGE_KEY, MESSAGES, type I18n, type Lang } from './i18n'

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)
  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    try {
      localStorage.setItem(LANG_STORAGE_KEY, l)
    } catch {
      // Not remembered, but still switched.
    }
  }, [])
  const value = useMemo<I18n>(() => {
    const messages = MESSAGES[lang]
    const format = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 })
    return {
      lang,
      setLang,
      t: (key, params) =>
        (messages[key] ?? en[key] ?? key).replace(/\{(\w+)\}/g, (m, name: string) =>
          params && name in params ? String(params[name]) : m,
        ),
      num: (n) => format.format(n),
    }
  }, [lang, setLang])
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
