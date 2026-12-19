import type { LanguageName, Task, ThemeName } from '../types/task'
import { parseTask } from './taskLogic'

export const TASKS_STORAGE_KEY = 'todo.tasks'
export const LISTS_STORAGE_KEY = 'todo.lists'
export const THEME_STORAGE_KEY = 'todo.theme'
export const LANGUAGE_STORAGE_KEY = 'todo.language'

// Reads JSON from localStorage and returns null on missing or invalid data.
function readJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) {
      return null
    }
    return JSON.parse(raw) as unknown
  } catch {
    return null
  }
}

// Writes a JSON value to localStorage.
function writeJson(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value))
}

// Loads saved tasks, dropping any invalid entries.
export function loadTasks(): Task[] {
  const stored = readJson(TASKS_STORAGE_KEY)
  if (!Array.isArray(stored)) {
    return []
  }
  return stored.flatMap((item) => {
    const task = parseTask(item)
    return task ? [task] : []
  })
}

// Saves the current task list.
export function saveTasks(tasks: Task[]): void {
  writeJson(TASKS_STORAGE_KEY, tasks)
}

// Loads custom list names.
export function loadLists(): string[] {
  const stored = readJson(LISTS_STORAGE_KEY)
  if (!Array.isArray(stored)) {
    return []
  }
  return stored.filter((item): item is string => typeof item === 'string')
}

// Saves custom list names.
export function saveLists(lists: string[]): void {
  writeJson(LISTS_STORAGE_KEY, lists)
}

// Loads a saved theme, or null when none is stored.
export function loadTheme(): ThemeName | null {
  const stored = localStorage.getItem(THEME_STORAGE_KEY)
  if (stored === 'light' || stored === 'dark') {
    return stored
  }
  return null
}

// Saves the selected theme.
export function saveTheme(theme: ThemeName): void {
  localStorage.setItem(THEME_STORAGE_KEY, theme)
}

// Uses the saved theme, otherwise the system preference.
export function resolveTheme(saved: ThemeName | null, prefersDark: boolean): ThemeName {
  if (saved) {
    return saved
  }
  return prefersDark ? 'dark' : 'light'
}

// True when a value is a supported UI language.
export function isLanguageName(value: unknown): value is LanguageName {
  return value === 'sl' || value === 'en'
}

// Loads a saved language, or null when none is stored.
export function loadLanguage(): LanguageName | null {
  const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY)
  return isLanguageName(stored) ? stored : null
}

// Saves the selected language.
export function saveLanguage(language: LanguageName): void {
  localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
}

// Uses the saved language, otherwise Slovenian.
export function resolveLanguage(saved: LanguageName | null): LanguageName {
  return saved ?? 'sl'
}
