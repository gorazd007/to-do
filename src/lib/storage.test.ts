import { beforeEach, describe, expect, it } from 'vitest'
import type { Task } from '../types/task'
import {
  LANGUAGE_STORAGE_KEY,
  LISTS_STORAGE_KEY,
  TASKS_STORAGE_KEY,
  THEME_STORAGE_KEY,
  loadLanguage,
  loadLists,
  loadTasks,
  loadTheme,
  resolveLanguage,
  resolveTheme,
  saveLanguage,
  saveLists,
  saveTasks,
  saveTheme,
} from './storage'

const sampleTask: Task = {
  id: 'abc',
  title: 'Write tests',
  status: 'open',
  list: 'work',
  dueDate: null,
  createdAt: '2026-12-19T08:00:00.000Z',
}

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('round-trips tasks and ignores invalid stored data', () => {
    saveTasks([sampleTask])
    expect(loadTasks()).toEqual([sampleTask])

    localStorage.setItem(TASKS_STORAGE_KEY, '{not json')
    expect(loadTasks()).toEqual([])

    localStorage.setItem(
      TASKS_STORAGE_KEY,
      JSON.stringify([sampleTask, { id: 1 }, null]),
    )
    expect(loadTasks()).toEqual([sampleTask])
  })

  it('loads older tasks that only stored a completed flag', () => {
    localStorage.setItem(
      TASKS_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'legacy',
          title: 'Call carpenter',
          completed: false,
          list: 'work',
          dueDate: null,
          createdAt: '2026-12-19T08:00:00.000Z',
        },
      ]),
    )

    expect(loadTasks()).toEqual([
      {
        id: 'legacy',
        title: 'Call carpenter',
        status: 'open',
        list: 'work',
        dueDate: null,
        createdAt: '2026-12-19T08:00:00.000Z',
      },
    ])
  })

  it('round-trips custom lists and theme', () => {
    saveLists(['home', 'garden'])
    expect(loadLists()).toEqual(['home', 'garden'])

    localStorage.setItem(LISTS_STORAGE_KEY, JSON.stringify(['ok', 2]))
    expect(loadLists()).toEqual(['ok'])

    expect(loadTheme()).toBeNull()
    saveTheme('dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(loadTheme()).toBe('dark')
    expect(resolveTheme(null, true)).toBe('dark')
    expect(resolveTheme('light', true)).toBe('light')
  })

  it('round-trips language and defaults to Slovenian', () => {
    expect(loadLanguage()).toBeNull()
    expect(resolveLanguage(null)).toBe('sl')

    saveLanguage('en')
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en')
    expect(loadLanguage()).toBe('en')
    expect(resolveLanguage('en')).toBe('en')

    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'de')
    expect(loadLanguage()).toBeNull()
  })
})
