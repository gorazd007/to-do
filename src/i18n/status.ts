import type { MessageKey } from './messages'
import { t } from './t'
import type { TaskStatus } from '../types/task'

const STATUS_KEYS: Record<TaskStatus, MessageKey> = {
  open: 'status.open',
  inProgress: 'status.inProgress',
  completed: 'status.completed',
}

// Returns the translated label for a task status.
export function displayStatus(status: TaskStatus): string {
  return t(STATUS_KEYS[status])
}
