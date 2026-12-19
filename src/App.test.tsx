import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { TASKS_STORAGE_KEY, THEME_STORAGE_KEY } from './lib/storage'

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.dataset.theme = 'light'
  })

  it('adds, marks in progress, completes, and persists a task', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(
      screen.getByPlaceholderText('What needs to be done?'),
      'Call carpenter',
    )
    await user.click(screen.getByRole('button', { name: 'Add ToDo' }))

    expect(screen.getByRole('button', { name: 'Call carpenter' })).toBeInTheDocument()
    expect(localStorage.getItem(TASKS_STORAGE_KEY)).toContain('Call carpenter')

    await user.click(screen.getByRole('button', { name: 'Status' }))
    await user.click(screen.getByRole('option', { name: 'In progress' }))
    expect(screen.getByRole('button', { name: 'Status' })).toHaveTextContent('In progress')
    await user.click(screen.getAllByRole('button', { name: 'In progress' })[0])
    expect(screen.getByRole('button', { name: 'Call carpenter' })).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: 'All' })[0])
    await user.click(screen.getByRole('button', { name: 'Status' }))
    await user.click(screen.getByRole('option', { name: 'Done' }))
    expect(screen.getByRole('button', { name: 'Status' })).toHaveTextContent('Done')
    await user.click(screen.getAllByRole('button', { name: 'Completed' })[0])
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

    expect(screen.getAllByRole('button', { name: 'Drag ToDo' }).length).toBeGreaterThan(0)
  })

  it('shows the GT-ToDo name', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'GT-ToDo' })).toBeInTheDocument()
  })

  it('switches and saves the theme', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Switch to dark theme' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')

    await user.click(screen.getByRole('button', { name: 'Switch to light theme' }))
    expect(document.documentElement.dataset.theme).toBe('light')
  })
})
