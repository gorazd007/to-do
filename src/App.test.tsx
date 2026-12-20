import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { setLocale } from './i18n/t'
import {
  LANGUAGE_STORAGE_KEY,
  TASKS_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from './lib/storage'

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
    setLocale('sl')
    document.documentElement.dataset.theme = 'light'
    document.documentElement.lang = 'sl'
  })

  it('adds, marks in progress, completes, and persists a task', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(
      screen.getByPlaceholderText('Kaj je treba narediti?'),
      'Call carpenter',
    )
    await user.click(screen.getByRole('button', { name: 'Dodaj ToDo' }))

    expect(screen.getByRole('button', { name: 'Call carpenter' })).toBeInTheDocument()
    expect(localStorage.getItem(TASKS_STORAGE_KEY)).toContain('Call carpenter')

    await user.click(screen.getByRole('button', { name: 'Stanje' }))
    await user.click(screen.getByRole('option', { name: 'V teku' }))
    expect(screen.getByRole('button', { name: 'Stanje' })).toHaveTextContent('V teku')
    await user.click(screen.getAllByRole('button', { name: 'V teku' })[0])
    expect(screen.getByRole('button', { name: 'Call carpenter' })).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: 'Vse' })[0])
    await user.click(screen.getByRole('button', { name: 'Stanje' }))
    await user.click(screen.getByRole('option', { name: 'Končano' }))
    expect(screen.getByRole('button', { name: 'Stanje' })).toHaveTextContent('Končano')
    await user.click(screen.getAllByRole('button', { name: 'Zaključeno' })[0])
    expect(screen.getByRole('button', { name: 'Call carpenter' })).toBeInTheDocument()
  })

  it('loads this browser\'s saved tasks when the app opens', () => {
    localStorage.setItem(
      TASKS_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'saved-1',
          title: 'Buy stamps',
          status: 'open',
          list: 'personal',
          dueDate: null,
          createdAt: '2026-12-19T08:00:00.000Z',
        },
      ]),
    )

    render(<App />)

    expect(screen.getByRole('button', { name: 'Buy stamps' })).toBeInTheDocument()
  })

  it('shows only the tasks stored in the current browser storage', () => {
    localStorage.setItem(
      TASKS_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'user-a',
          title: 'User A task',
          status: 'open',
          list: 'work',
          dueDate: null,
          createdAt: '2026-12-19T08:00:00.000Z',
        },
      ]),
    )
    const { unmount } = render(<App />)
    expect(screen.getByRole('button', { name: 'User A task' })).toBeInTheDocument()
    unmount()

    localStorage.clear()
    localStorage.setItem(
      TASKS_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'user-b',
          title: 'User B task',
          status: 'open',
          list: 'personal',
          dueDate: null,
          createdAt: '2026-12-19T09:00:00.000Z',
        },
      ]),
    )
    render(<App />)

    expect(screen.getByRole('button', { name: 'User B task' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'User A task' })).not.toBeInTheDocument()
  })

  it('shows a drag handle on each saved todo', () => {
    localStorage.setItem(
      TASKS_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'saved-1',
          title: 'Buy stamps',
          status: 'open',
          list: 'personal',
          dueDate: null,
          createdAt: '2026-12-19T08:00:00.000Z',
        },
      ]),
    )

    render(<App />)

    expect(screen.getAllByRole('button', { name: 'Povleci ToDo' }).length).toBeGreaterThan(0)
    expect(screen.getByRole('listitem')).toHaveClass('is-open')
  })

  it('marks in-progress and done cards with status classes', () => {
    localStorage.setItem(
      TASKS_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'progress-1',
          title: 'Call carpenter',
          status: 'inProgress',
          list: 'work',
          dueDate: null,
          createdAt: '2026-12-19T08:00:00.000Z',
        },
        {
          id: 'done-1',
          title: 'Buy stamps',
          status: 'completed',
          list: 'personal',
          dueDate: null,
          createdAt: '2026-12-19T08:05:00.000Z',
        },
      ]),
    )

    render(<App />)

    expect(screen.getByRole('button', { name: 'Call carpenter' }).closest('li')).toHaveClass(
      'is-progress',
    )
    expect(screen.getByRole('button', { name: 'Buy stamps' }).closest('li')).toHaveClass(
      'is-done',
    )
  })

  it('deletes a custom list and keeps its tasks', async () => {
    const user = userEvent.setup()
    render(<App />)

    const listInputs = screen.getAllByPlaceholderText('Ime seznama')
    await user.type(listInputs[0], 'Vrt')
    await user.click(screen.getAllByRole('button', { name: 'Dodaj seznam' })[0])
    expect(screen.getAllByRole('button', { name: 'Vrt' }).length).toBeGreaterThan(0)

    await user.type(screen.getByPlaceholderText('Kaj je treba narediti?'), 'Zalij rože')
    await user.click(screen.getByRole('button', { name: 'Dodaj ToDo' }))
    expect(screen.getByRole('button', { name: 'Zalij rože' })).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: 'Izbriši seznam Vrt' })[0])

    expect(screen.queryByRole('button', { name: 'Vrt' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Zalij rože' })).toBeInTheDocument()
    expect(screen.getAllByText('Osebno').length).toBeGreaterThan(0)
  })

  it('shows the GT-ToDo name', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'GT-ToDo' })).toBeInTheDocument()
  })

  it('starts in Slovenian and switches to English', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByPlaceholderText('Kaj je treba narediti?')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Slovenščina' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await user.click(screen.getByRole('button', { name: 'Angleščina' }))

    expect(screen.getByPlaceholderText('What needs to be done?')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })

  it('loads a saved English language choice', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en')
    render(<App />)

    expect(screen.getByPlaceholderText('What needs to be done?')).toBeInTheDocument()
  })

  it('switches and saves the theme', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Preklopi na temno temo' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')

    await user.click(screen.getByRole('button', { name: 'Preklopi na svetlo temo' }))
    expect(document.documentElement.dataset.theme).toBe('light')
  })
})
