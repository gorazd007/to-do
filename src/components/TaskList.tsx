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

// Renders the filtered task rows or an empty state.
export function TaskList() {
  const { visibleTasks, statusFilter, query } = useTodos()

  if (visibleTasks.length === 0) {
    return <p className="empty-state">{emptyMessage(statusFilter, query)}</p>
  }

  return (
    <ul className="task-list">
      {visibleTasks.map((task) => (
        <TaskItem key={task.id} task={task} />
      ))}
    </ul>
  )
}
