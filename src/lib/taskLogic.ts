import type {
  StatusFilter,
  Task,
  TaskDraft,
  TaskPatch,
  TaskStatus,
} from '../types/task'

export const DEFAULT_LISTS = ['personal', 'work', 'shopping'] as const
export const TASK_STATUSES: TaskStatus[] = ['open', 'inProgress', 'completed']

const DEFAULT_LIST_SET = new Set<string>(DEFAULT_LISTS)
const TASK_STATUS_SET = new Set<string>(TASK_STATUSES)

// Creates a new open task from form input.
export function createTask(draft: TaskDraft, now = new Date()): Task {
  return {
    id: crypto.randomUUID(),
    title: draft.title.trim(),
    status: 'open',
    list: normalizeListName(draft.list),
    dueDate: draft.dueDate || null,
    createdAt: now.toISOString(),
  }
}

// Trims a list name and falls back to personal.
export function normalizeListName(list: string): string {
  const trimmed = list.trim()
  return trimmed.length > 0 ? trimmed : 'personal'
}

// True when a value is one of the allowed task statuses.
export function isTaskStatus(value: unknown): value is TaskStatus {
  return typeof value === 'string' && TASK_STATUS_SET.has(value)
}

// True when the task is finished.
export function isCompleted(task: Task): boolean {
  return task.status === 'completed'
}

// True when the task still needs work, including in-progress items.
export function isUnfinished(task: Task): boolean {
  return task.status !== 'completed'
}

// Sets the status for one task.
export function setTaskStatus(
  tasks: Task[],
  id: string,
  status: TaskStatus,
): Task[] {
  return tasks.map((task) => (task.id === id ? { ...task, status } : task))
}

// Removes one task by id.
export function deleteTask(tasks: Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id)
}

// Moves one task to the position of another task.
export function moveTask(
  tasks: Task[],
  draggedId: string,
  targetId: string,
): Task[] {
  if (draggedId === targetId) {
    return tasks
  }

  const from = tasks.findIndex((task) => task.id === draggedId)
  const to = tasks.findIndex((task) => task.id === targetId)
  if (from === -1 || to === -1) {
    return tasks
  }

  const next = [...tasks]
  const [dragged] = next.splice(from, 1)
  next.splice(to, 0, dragged)
  return next
}

// Puts a deleted task back at its previous index.
export function restoreTask(tasks: Task[], task: Task, index: number): Task[] {
  if (tasks.some((item) => item.id === task.id)) {
    return tasks
  }

  const next = [...tasks]
  const safeIndex = Math.min(Math.max(index, 0), next.length)
  next.splice(safeIndex, 0, task)
  return next
}

// Updates title, list, due date, or status for one task.
export function updateTask(tasks: Task[], id: string, patch: TaskPatch): Task[] {
  return tasks.map((task) => {
    if (task.id !== id) {
      return task
    }

    return {
      ...task,
      title: patch.title !== undefined ? patch.title.trim() : task.title,
      list: patch.list !== undefined ? normalizeListName(patch.list) : task.list,
      dueDate: patch.dueDate !== undefined ? patch.dueDate || null : task.dueDate,
      status: patch.status !== undefined ? patch.status : task.status,
    }
  })
}

// True when an unfinished task is due before today.
export function isOverdue(task: Task, today: string): boolean {
  return Boolean(isUnfinished(task) && task.dueDate && task.dueDate < today)
}

// True when an unfinished task is due today.
export function isDueToday(task: Task, today: string): boolean {
  return Boolean(isUnfinished(task) && task.dueDate === today)
}

// Filters tasks by view, list, and search text.
export function filterTasks(
  tasks: Task[],
  options: {
    status: StatusFilter
    list: string
    query: string
    today: string
  },
): Task[] {
  const query = options.query.trim().toLowerCase()

  return tasks.filter((task) => {
    if (options.list !== 'all' && task.list !== options.list) {
      return false
    }

    if (query && !task.title.toLowerCase().includes(query)) {
      return false
    }

    if (options.status === 'completed') {
      return isCompleted(task)
    }

    if (options.status === 'inProgress') {
      return task.status === 'inProgress'
    }

    if (options.status === 'today') {
      return isDueToday(task, options.today)
    }

    if (options.status === 'overdue') {
      return isOverdue(task, options.today)
    }

    return true
  })
}

// Returns default lists plus any custom list names from tasks or saved lists.
export function collectLists(tasks: Task[], extraLists: string[] = []): string[] {
  const names = new Set<string>([...DEFAULT_LISTS, ...extraLists.map(normalizeListName)])

  for (const task of tasks) {
    names.add(normalizeListName(task.list))
  }

  const custom = [...names].filter((name) => !DEFAULT_LIST_SET.has(name)).sort()
  return [...DEFAULT_LISTS, ...custom]
}

// True when a list is one of the built-in names.
export function isDefaultList(name: string): boolean {
  return DEFAULT_LIST_SET.has(normalizeListName(name))
}

// Adds a custom list name when it is not already present.
export function addListName(lists: string[], name: string): string[] {
  const normalized = normalizeListName(name)
  if (lists.includes(normalized) || DEFAULT_LIST_SET.has(normalized)) {
    return lists
  }
  return [...lists, normalized]
}

// Removes a custom list name. Built-in lists stay in place.
export function removeListName(lists: string[], name: string): string[] {
  const normalized = normalizeListName(name)
  if (isDefaultList(normalized)) {
    return lists
  }
  return lists.filter((list) => list !== normalized)
}

// Moves every task from one list onto another list.
export function reassignList(tasks: Task[], fromList: string, toList: string): Task[] {
  const from = normalizeListName(fromList)
  const to = normalizeListName(toList)
  return tasks.map((task) => (task.list === from ? { ...task, list: to } : task))
}

// Counts unfinished tasks in the current list scope.
export function countOpenTasks(tasks: Task[], list: string): number {
  return tasks.filter(
    (task) => isUnfinished(task) && (list === 'all' || task.list === list),
  ).length
}

// Reads a stored task, including older records that only had a completed flag.
export function parseTask(value: unknown): Task | null {
  if (!value || typeof value !== 'object') {
    return null
  }

  const task = value as Record<string, unknown>
  if (
    typeof task.id !== 'string' ||
    typeof task.title !== 'string' ||
    typeof task.list !== 'string' ||
    (task.dueDate !== null && typeof task.dueDate !== 'string') ||
    typeof task.createdAt !== 'string'
  ) {
    return null
  }

  const status = readStoredStatus(task)
  if (!status) {
    return null
  }

  return {
    id: task.id,
    title: task.title,
    status,
    list: task.list,
    dueDate: task.dueDate,
    createdAt: task.createdAt,
  }
}

// Maps new status values and the old completed boolean onto TaskStatus.
function readStoredStatus(task: Record<string, unknown>): TaskStatus | null {
  if (isTaskStatus(task.status)) {
    return task.status
  }

  if (typeof task.completed === 'boolean') {
    return task.completed ? 'completed' : 'open'
  }

  return null
}
