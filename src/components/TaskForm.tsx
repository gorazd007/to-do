import { useId, useRef, useState, type FormEvent } from 'react'
import { useTodos } from '../context/useTodos'
import { displayListName } from '../i18n/lists'
import { t } from '../i18n/t'
import { RoundedSelect } from './RoundedSelect'

type TaskFormProps = {
  autoFocus?: boolean
  onAdded?: () => void
}

// Uses the current list filter, or personal when every list is shown.
function defaultListForFilter(listFilter: string): string {
  return listFilter === 'all' ? 'personal' : listFilter
}

// Collects a new task title, list, and optional due date.
export function TaskForm({ autoFocus = false, onAdded }: TaskFormProps) {
  const { addTask, listFilter, lists } = useTodos()
  const titleId = useId()
  const listId = useId()
  const dueId = useId()
  const titleRef = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState('')
  const [chosenList, setChosenList] = useState<string | null>(null)
  const [seenFilter, setSeenFilter] = useState(listFilter)
  const [dueDate, setDueDate] = useState('')
  const list = chosenList ?? defaultListForFilter(listFilter)

  // Reset a manual list choice when the sidebar or chip filter changes.
  if (listFilter !== seenFilter) {
    setSeenFilter(listFilter)
    setChosenList(null)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    addTask({
      title,
      list,
      dueDate: dueDate || null,
    })
    setTitle('')
    setDueDate('')
    setChosenList(null)
    titleRef.current?.focus()
    onAdded?.()
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="task-form-main">
        <label className="sr-only" htmlFor={titleId}>
          {t('form.title')}
        </label>
        <input
          id={titleId}
          ref={titleRef}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder={t('form.titlePlaceholder')}
          autoComplete="off"
          autoFocus={autoFocus}
        />
        <button type="submit" className="primary-button">
          {t('form.add')}
        </button>
      </div>
      <div className="task-form-meta">
        <div className="task-form-field">
          <span>{t('form.list')}</span>
          <RoundedSelect
            id={listId}
            value={list}
            onChange={setChosenList}
            ariaLabel={t('form.list')}
            options={lists.map((item) => ({
              value: item,
              label: displayListName(item),
            }))}
          />
        </div>
        <label htmlFor={dueId}>
          {t('form.dueDate')}
          <input
            id={dueId}
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
        </label>
      </div>
    </form>
  )
}
