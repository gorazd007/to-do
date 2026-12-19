import { getLocale } from '../i18n/t'

// Formats a Date as a local YYYY-MM-DD key.
export function toDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Returns today's local date key.
export function todayKey(now = new Date()): string {
  return toDateKey(now)
}

// Turns a stored date key into a short label for the active language.
export function formatDateKey(dateKey: string): string {
  const [year, month, day] = dateKey.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.toLocaleDateString(getLocale() === 'sl' ? 'sl-SI' : 'en', {
    month: 'short',
    day: 'numeric',
  })
}
