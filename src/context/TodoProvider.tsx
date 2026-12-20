import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { todayKey } from '../lib/dates'
import {
  loadLists,
  loadTasks,
  saveLists,
  saveTasks,
} from '../lib/storage'
import {
  addListName,
  collectLists,
  isDefaultList,
  reassignList,
  removeListName,
  countOpenTasks,
  createTask,
  deleteTask,
  filterTasks,
  moveTask,
  restoreTask,
  setTaskStatus,
  updateTask,
} from '../lib/taskLogic'
import type {
  StatusFilter,
  Task,
  TaskDraft,
  TaskPatch,
  TaskStatus,
} from '../types/task'
import { TodoContext } from './todo-context'

type TodoProviderProps = {
  children: ReactNode
}

// Holds tasks, filters, and list names, and keeps them in localStorage.
export function TodoProvider({ children }: TodoProviderProps) {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks())
  const [customLists, setCustomLists] = useState<string[]>(() => loadLists())
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [listFilter, setListFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [lastDeleted, setLastDeleted] = useState<{
    task: Task
    index: number
  } | null>(null)

  useEffect(() => {
    saveTasks(tasks)
  }, [tasks])

  useEffect(() => {
    saveLists(customLists)
  }, [customLists])

  const lists = useMemo(
    () => collectLists(tasks, customLists),
    [tasks, customLists],
  )

  const visibleTasks = useMemo(
    () =>
      filterTasks(tasks, {
        status: statusFilter,
        list: listFilter,
        query,
        today: todayKey(),
      }),
    [tasks, statusFilter, listFilter, query],
  )

  const openCount = useMemo(
    () => countOpenTasks(tasks, listFilter),
    [tasks, listFilter],
  )

  const addTask = useCallback(
    (draft: TaskDraft) => {
      const title = draft.title.trim()
      if (!title) {
        return
      }

      const list = draft.list === 'all' ? 'personal' : draft.list
      setTasks((current) => [createTask({ ...draft, title, list }), ...current])
      setCustomLists((current) => addListName(current, list))
    },
    [],
  )

  const addList = useCallback((name: string) => {
    const trimmed = name.trim()
    if (!trimmed) {
      return
    }
    setCustomLists((current) => addListName(current, trimmed))
    setListFilter(trimmed)
  }, [])

  // Deletes a custom list and moves any remaining tasks to Personal.
  const deleteList = useCallback((name: string) => {
    if (isDefaultList(name)) {
      return
    }
    setCustomLists((current) => removeListName(current, name))
    setTasks((current) => reassignList(current, name, 'personal'))
    setListFilter((current) => (current === name ? 'all' : current))
  }, [])

  const setTaskStatusById = useCallback((id: string, status: TaskStatus) => {
    setTasks((current) => setTaskStatus(current, id, status))
  }, [])

  const updateTaskById = useCallback((id: string, patch: TaskPatch) => {
    if (patch.title !== undefined && !patch.title.trim()) {
      return
    }
    setTasks((current) => updateTask(current, id, patch))
    if (patch.list) {
      setCustomLists((current) => addListName(current, patch.list ?? ''))
    }
  }, [])

  const deleteTaskById = useCallback(
    (id: string) => {
      const index = tasks.findIndex((task) => task.id === id)
      if (index === -1) {
        return
      }
      setLastDeleted({ task: tasks[index], index })
      setTasks((current) => deleteTask(current, id))
    },
    [tasks],
  )

  const reorderTasks = useCallback((draggedId: string, targetId: string) => {
    setTasks((current) => moveTask(current, draggedId, targetId))
  }, [])

  const undoDelete = useCallback(() => {
    if (!lastDeleted) {
      return
    }

    setTasks((current) => restoreTask(current, lastDeleted.task, lastDeleted.index))
    setLastDeleted(null)
  }, [lastDeleted])

  const dismissUndo = useCallback(() => {
    setLastDeleted(null)
  }, [])

  const value = useMemo(
    () => ({
      tasks,
      lists,
      statusFilter,
      listFilter,
      query,
      visibleTasks,
      openCount,
      lastDeleted,
      setStatusFilter,
      setListFilter,
      setQuery,
      addTask,
      addList,
      deleteList,
      setTaskStatusById,
      updateTaskById,
      deleteTaskById,
      reorderTasks,
      undoDelete,
      dismissUndo,
    }),
    [
      tasks,
      lists,
      statusFilter,
      listFilter,
      query,
      visibleTasks,
      openCount,
      lastDeleted,
      addTask,
      addList,
      deleteList,
      setTaskStatusById,
      updateTaskById,
      deleteTaskById,
      reorderTasks,
      undoDelete,
      dismissUndo,
    ],
  )

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>
}
