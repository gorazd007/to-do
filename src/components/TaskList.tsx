import { useRef, useState, type PointerEvent } from 'react'
import { useTodos } from '../context/useTodos'
import type { MessageKey } from '../i18n/messages'
import { t } from '../i18n/t'
import type { StatusFilter } from '../types/task'
import { TaskItem } from './TaskItem'

const EMPTY_MESSAGES: Record<StatusFilter, MessageKey> = {
  all: 'empty.all',
  inProgress: 'empty.inProgress',
  today: 'empty.today',
  overdue: 'empty.overdue',
  completed: 'empty.completed',
}

// Picks the empty-state message for the current view.
function emptyMessage(status: StatusFilter, query: string): string {
  if (query.trim()) {
    return t('empty.search')
  }
  return t(EMPTY_MESSAGES[status])
}

// Finds the task card under a pointer so a drag can drop onto it.
function taskIdAtPoint(x: number, y: number): string | null {
  const node = document.elementFromPoint(x, y)
  if (!(node instanceof Element)) {
    return null
  }
  return node.closest('[data-task-id]')?.getAttribute('data-task-id') ?? null
}

// Renders the filtered task rows or an empty state.
export function TaskList() {
  const { visibleTasks, statusFilter, query, reorderTasks } = useTodos()
  const draggingIdRef = useRef<string | null>(null)
  const overIdRef = useRef<string | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)

  if (visibleTasks.length === 0) {
    return <p className="empty-state">{emptyMessage(statusFilter, query)}</p>
  }

  function startDrag(taskId: string, event: PointerEvent<HTMLButtonElement>) {
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    draggingIdRef.current = taskId
    overIdRef.current = taskId
    setDraggingId(taskId)
    setOverId(taskId)
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!draggingIdRef.current) {
      return
    }

    const targetId = taskIdAtPoint(event.clientX, event.clientY)
    if (targetId) {
      overIdRef.current = targetId
      setOverId(targetId)
    }
  }

  function endDrag(event: PointerEvent<HTMLButtonElement>) {
    const draggedId = draggingIdRef.current
    const targetId =
      taskIdAtPoint(event.clientX, event.clientY) ?? overIdRef.current

    if (draggedId && targetId && draggedId !== targetId) {
      reorderTasks(draggedId, targetId)
    }

    draggingIdRef.current = null
    overIdRef.current = null
    setDraggingId(null)
    setOverId(null)

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  return (
    <ul className={draggingId ? 'task-list is-dragging' : 'task-list'}>
      {visibleTasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          isDragging={draggingId === task.id}
          isDropTarget={Boolean(draggingId && overId === task.id && draggingId !== task.id)}
          onDragHandlePointerDown={(event) => startDrag(task.id, event)}
          onDragHandlePointerMove={moveDrag}
          onDragHandlePointerUp={endDrag}
        />
      ))}
    </ul>
  )
}
