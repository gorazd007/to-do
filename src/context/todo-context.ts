import { createContext } from 'react'
import type {
  StatusFilter,
  Task,
  TaskDraft,
  TaskPatch,
  TaskStatus,
} from '../types/task'

export type TodoContextValue = {
  tasks: Task[]
  lists: string[]
  statusFilter: StatusFilter
  listFilter: string
  query: string
  visibleTasks: Task[]
  openCount: number
  lastDeleted: { task: Task; index: number } | null
  setStatusFilter: (status: StatusFilter) => void
  setListFilter: (list: string) => void
  setQuery: (query: string) => void
  addTask: (draft: TaskDraft) => void
  addList: (name: string) => void
  deleteList: (name: string) => void
  setTaskStatusById: (id: string, status: TaskStatus) => void
  updateTaskById: (id: string, patch: TaskPatch) => void
  deleteTaskById: (id: string) => void
  reorderTasks: (draggedId: string, targetId: string) => void
  undoDelete: () => void
  dismissUndo: () => void
}

export const TodoContext = createContext<TodoContextValue | null>(null)
