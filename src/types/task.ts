export type StatusFilter =
  | 'all'
  | 'inProgress'
  | 'today'
  | 'overdue'
  | 'completed'

export type TaskStatus = 'open' | 'inProgress' | 'completed'

export type ThemeName = 'light' | 'dark'

export type LanguageName = 'sl' | 'en'

export type Task = {
  id: string
  title: string
  status: TaskStatus
  list: string
  dueDate: string | null
  createdAt: string
}

export type TaskDraft = {
  title: string
  list: string
  dueDate: string | null
}

export type TaskPatch = Partial<Pick<Task, 'title' | 'list' | 'dueDate' | 'status'>>
