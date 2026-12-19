import { createContext } from 'react'
import type { LanguageName } from '../types/task'

export type LanguageContextValue = {
  locale: LanguageName
  setLanguage: (language: LanguageName) => void
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)
