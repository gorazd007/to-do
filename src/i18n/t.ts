import { messages, type MessageKey } from './messages'
import type { LanguageName } from '../types/task'

let currentLocale: LanguageName = 'sl'

// Sets the active UI language for later t() calls.
export function setLocale(locale: LanguageName): void {
  currentLocale = locale
}

// Returns the active UI language.
export function getLocale(): LanguageName {
  return currentLocale
}

// Returns the translated string for a UI key.
export function t(key: MessageKey): string {
  return messages[currentLocale][key]
}

// Fills {placeholders} in a translated string.
export function tf(key: MessageKey, vars: Record<string, string>): string {
  return Object.entries(vars).reduce(
    (text, [name, value]) => text.replaceAll(`{${name}}`, value),
    t(key),
  )
}
