import { useContext } from 'react'
import { LanguageContext } from './language-context'

// Reads the language store. Must be used under LanguageProvider.
export function useLanguage() {
  const value = useContext(LanguageContext)
  if (!value) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return value
}
