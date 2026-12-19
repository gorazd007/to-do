import { messages, type MessageKey } from './messages'

// Returns the translated string for a UI key.
export function t(key: MessageKey): string {
  return messages[key]
}

// Fills {placeholders} in a translated string.
export function tf(key: MessageKey, vars: Record<string, string>): string {
  return Object.entries(vars).reduce(
    (text, [name, value]) => text.replaceAll(`{${name}}`, value),
    t(key),
  )
}
