import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { useTodos } from '../context/useTodos'
import { formatDateKey, todayKey } from '../lib/dates'
import {
  isCompleted,
  isDueToday,
  isOverdue,
  isTaskStatus,
  TASK_STATUSES,
} from '../lib/taskLogic'
import { displayListName } from '../i18n/lists'
import { displayStatus } from '../i18n/status'
import { t, tf } from '../i18n/t'
import type { Task, TaskStatus } from '../types/task'
import { RoundedSelect } from './RoundedSelect'

type TaskItemProps = {
  task: Task
}

// Builds the due-date label for a task row.
function dueLabel(task: Task, today: string): string | null {
  if (!task.dueDate) {
    return null
  }
  if (isOverdue(task, today)) {
    return t('task.overdue')
  }
  if (isDueToday(task, today)) {
    return t('task.dueToday')
  }
  return tf('task.dueOn', { date: formatDateKey(task.dueDate) })
}

// CSS class for the current task status.
function statusClass(task: Task): string {
  if (isCompleted(task)) {
    return 'task-item is-done'
  }
  if (task.status === 'inProgress') {
    return 'task-item is-progress'
  }
  return 'task-item'
}

// Status choices for the task dropdowns.
function statusOptions() {
  return TASK_STATUSES.map((item) => ({
    value: item,
    label: displayStatus(item),
  }))
}

// Renders one task with status, edit, and delete actions.
export function TaskItem({ task }: TaskItemProps) {
  const { lists, setTaskStatusById, updateTaskById, deleteTaskById } = useTodos()
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [list, setList] = useState(task.list)
  const [dueDate, setDueDate] = useState(task.dueDate ?? '')
  const [status, setStatus] = useState<TaskStatus>(task.status)
  const today = todayKey()
  const label = dueLabel(task, today)

  function startEdit() {
    setTitle(task.title)
    setList(task.list)
    setDueDate(task.dueDate ?? '')
    setStatus(task.status)
    setIsEditing(true)
  }

  function cancelEdit() {
    setIsEditing(false)
  }

  function saveEdit(event?: FormEvent) {
    event?.preventDefault()
    updateTaskById(task.id, {
      title,
      list,
      dueDate: dueDate || null,
      status,
    })
    setIsEditing(false)
  }

  function handleEditKey(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      cancelEdit()
    }
  }

  function handleStatusChange(nextStatus: TaskStatus) {
    setTaskStatusById(task.id, nextStatus)
  }

  if (isEditing) {
    return (
      <li className="task-item is-editing">
        <form className="task-edit-form" onSubmit={saveEdit} onKeyDown={handleEditKey}>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-label={t('form.title')}
            autoFocus
          />
          <RoundedSelect
            value={list}
            onChange={setList}
            ariaLabel={t('form.list')}
            options={lists.map((item) => ({
              value: item,
              label: displayListName(item),
            }))}
          />
          <RoundedSelect
            className={`status-select status-${status}`}
            value={status}
            onChange={(nextValue) => {
              if (isTaskStatus(nextValue)) {
                setStatus(nextValue)
              }
            }}
            ariaLabel={t('task.status')}
            options={statusOptions()}
          />
          <input
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            aria-label={t('form.dueDate')}
          />
          <div className="task-edit-actions">
            <button type="submit" className="primary-button">
              {t('form.save')}
            </button>
            <button type="button" onClick={cancelEdit}>
              {t('form.cancel')}
            </button>
          </div>
        </form>
      </li>
    )
  }

  return (
    <li className={statusClass(task)}>
      <div className="task-body">
        <button type="button" className="task-title" onClick={startEdit}>
          {task.title}
        </button>
        <p className="task-meta">
          <span>{displayListName(task.list)}</span>
          <RoundedSelect
            className={`status-badge status-${task.status}`}
            value={task.status}
            onChange={(nextValue) => {
              if (isTaskStatus(nextValue)) {
                handleStatusChange(nextValue)
              }
            }}
            ariaLabel={t('task.status')}
            options={statusOptions()}
          />
          {label ? (
            <span className={isOverdue(task, today) ? 'due is-overdue' : 'due'}>
              {label}
            </span>
          ) : null}
        </p>
      </div>
      <div className="task-actions">
        <button type="button" onClick={startEdit}>
          {t('task.edit')}
        </button>
        <button
          type="button"
          className="danger-button"
          onClick={() => deleteTaskById(task.id)}
        >
          {t('task.delete')}
        </button>
      </div>
    </li>
  )
}
