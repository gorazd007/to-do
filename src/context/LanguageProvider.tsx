import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { setLocale } from '../i18n/t'
import { loadLanguage, resolveLanguage, saveLanguage } from '../lib/storage'
import type { LanguageName } from '../types/task'
import { LanguageContext } from './language-context'

type LanguageProviderProps = {
  children: ReactNode
}

// Applies the language to the document for accessibility and dates.
function applyLanguage(language: LanguageName): void {
  document.documentElement.lang = language
}

// Provides the current language and persists the choice.
export function LanguageProvider({ children }: LanguageProviderProps) {
  const [locale, setLocaleState] = useState<LanguageName>(() => {
    const language = resolveLanguage(loadLanguage())
    setLocale(language)
    applyLanguage(language)
    return language
  })

  useEffect(() => {
    setLocale(locale)
    applyLanguage(locale)
    saveLanguage(locale)
  }, [locale])

  const setLanguage = useCallback((language: LanguageName) => {
    setLocale(language)
    setLocaleState(language)
  }, [])

  const value = useMemo(() => ({ locale, setLanguage }), [locale, setLanguage])

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  )
}
