import type { MessageKey } from './messages'
import { t } from './t'

const DEFAULT_LIST_KEYS: Record<string, MessageKey> = {
  personal: 'list.personal',
  work: 'list.work',
  shopping: 'list.shopping',
}

// Shows a translated name for default lists, or the custom name as typed.
export function displayListName(list: string): string {
  const key = DEFAULT_LIST_KEYS[list]
  return key ? t(key) : list
}
