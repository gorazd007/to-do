import { describe, expect, it } from 'vitest'
import type { Task } from '../types/task'
import {
  addListName,
  collectLists,
  countOpenTasks,
  isDefaultList,
  reassignList,
  removeListName,
  createTask,
  deleteTask,
  filterTasks,
  isOverdue,
  parseTask,
  moveTask,
  restoreTask,
  setTaskStatus,
  updateTask,
} from './taskLogic'

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: '1',
    title: 'Buy milk',
    status: 'open',
    list: 'shopping',
    dueDate: '2026-12-19',
    createdAt: '2026-12-18T10:00:00.000Z',
    ...overrides,
  }
}

describe('createTask', () => {
  it('trims the title and defaults an empty list to personal', () => {
    const task = createTask(
      { title: '  Call mom  ', list: '  ', dueDate: null },
      new Date('2026-12-19T08:00:00.000Z'),
    )

    expect(task.title).toBe('Call mom')
    expect(task.list).toBe('personal')
    expect(task.status).toBe('open')
    expect(task.dueDate).toBeNull()
  })
})

describe('setTaskStatus', () => {
  it('marks a started task as in progress without completing it', () => {
    const tasks = [
      makeTask({ title: 'Call carpenter' }),
      makeTask({ id: '2', title: 'Other' }),
    ]
    const next = setTaskStatus(tasks, '1', 'inProgress')

    expect(next[0].status).toBe('inProgress')
    expect(next[1].status).toBe('open')
  })
})

describe('deleteTask and restoreTask', () => {
  it('removes a task and can put it back at the same index', () => {
    const tasks = [
      makeTask({ id: '1' }),
      makeTask({ id: '2', title: 'Second' }),
      makeTask({ id: '3', title: 'Third' }),
    ]
    const removed = deleteTask(tasks, '2')
    expect(removed.map((task) => task.id)).toEqual(['1', '3'])

    const restored = restoreTask(removed, tasks[1], 1)
    expect(restored.map((task) => task.id)).toEqual(['1', '2', '3'])
    expect(restoreTask(restored, tasks[1], 1)).toEqual(restored)
  })
})

describe('moveTask', () => {
  it('moves a task from the bottom to the first position', () => {
    const tasks = [
      makeTask({ id: '1', title: 'First' }),
      makeTask({ id: '2', title: 'Second' }),
      makeTask({ id: '3', title: 'Third' }),
    ]

    expect(moveTask(tasks, '3', '1').map((task) => task.id)).toEqual([
      '3',
      '1',
      '2',
    ])
    expect(moveTask(tasks, '1', '1')).toBe(tasks)
    expect(moveTask(tasks, 'missing', '1')).toBe(tasks)
  })
})

describe('updateTask', () => {
  it('updates title, list, and due date', () => {
    const next = updateTask([makeTask()], '1', {
      title: '  Buy oat milk ',
      list: 'personal',
      dueDate: null,
    })

    expect(next[0]).toMatchObject({
      title: 'Buy oat milk',
      list: 'personal',
      dueDate: null,
    })
  })
})

describe('filterTasks', () => {
  const today = '2026-12-19'
  const tasks = [
    makeTask({ id: 'open', title: 'Open today', dueDate: today }),
    makeTask({
      id: 'waiting',
      title: 'Call carpenter',
      status: 'inProgress',
      dueDate: '2026-12-21',
      list: 'work',
    }),
    makeTask({ id: 'late', title: 'Late bill', dueDate: '2026-12-18', list: 'work' }),
    makeTask({
      id: 'done',
      title: 'Done task',
      status: 'completed',
      dueDate: today,
    }),
    makeTask({ id: 'later', title: 'Later plan', dueDate: '2026-12-21' }),
  ]

  it('keeps completed tasks in the all view', () => {
    const result = filterTasks(tasks, {
      status: 'all',
      list: 'all',
      query: '',
      today,
    })
    expect(result.map((task) => task.id)).toEqual([
      'open',
      'waiting',
      'late',
      'done',
      'later',
    ])
  })

  it('returns only in-progress tasks', () => {
    const result = filterTasks(tasks, {
      status: 'inProgress',
      list: 'all',
      query: '',
      today,
    })
    expect(result.map((task) => task.id)).toEqual(['waiting'])
  })

  it('returns unfinished tasks due today, including none that are done', () => {
    const result = filterTasks(tasks, {
      status: 'today',
      list: 'all',
      query: '',
      today,
    })
    expect(result.map((task) => task.id)).toEqual(['open'])
  })

  it('returns overdue unfinished tasks and can search by title', () => {
    expect(isOverdue(tasks[2], today)).toBe(true)

    const overdue = filterTasks(tasks, {
      status: 'overdue',
      list: 'all',
      query: '',
      today,
    })
    expect(overdue.map((task) => task.id)).toEqual(['late'])

    const searched = filterTasks(tasks, {
      status: 'all',
      list: 'shopping',
      query: 'later',
      today,
    })
    expect(searched.map((task) => task.id)).toEqual(['later'])
  })

  it('returns completed tasks in the completed view', () => {
    const result = filterTasks(tasks, {
      status: 'completed',
      list: 'all',
      query: '',
      today,
    })
    expect(result.map((task) => task.id)).toEqual(['done'])
  })
})

describe('lists helpers', () => {
  it('collects default and custom lists and counts unfinished tasks', () => {
    const tasks = [
      makeTask({ list: 'home' }),
      makeTask({ id: '2', list: 'work', status: 'inProgress' }),
      makeTask({ id: '3', list: 'work', status: 'completed' }),
    ]

    expect(collectLists(tasks, ['garden'])).toEqual([
      'personal',
      'work',
      'shopping',
      'garden',
      'home',
    ])
    expect(addListName(['garden'], 'garden')).toEqual(['garden'])
    expect(addListName(['garden'], 'home')).toEqual(['garden', 'home'])
    expect(countOpenTasks(tasks, 'all')).toBe(2)
    expect(countOpenTasks(tasks, 'work')).toBe(1)
  })

  it('removes a custom list and moves its tasks to personal', () => {
    expect(isDefaultList('work')).toBe(true)
    expect(isDefaultList('garden')).toBe(false)
    expect(removeListName(['garden', 'home'], 'garden')).toEqual(['home'])
    expect(removeListName(['garden'], 'work')).toEqual(['garden'])

    const tasks = [
      makeTask({ list: 'garden' }),
      makeTask({ id: '2', list: 'work' }),
    ]
    expect(reassignList(tasks, 'garden', 'personal').map((task) => task.list)).toEqual([
      'personal',
      'work',
    ])
  })
})

describe('parseTask', () => {
  it('migrates older completed flags and rejects invalid records', () => {
    expect(
      parseTask({
        id: 'old',
        title: 'Old task',
        completed: true,
        list: 'work',
        dueDate: null,
        createdAt: '2026-12-19T08:00:00.000Z',
      }),
    ).toMatchObject({ id: 'old', status: 'completed' })

    expect(parseTask({ id: 1 })).toBeNull()
  })
})
