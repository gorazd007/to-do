import { useTodos } from '../context/useTodos'
import { displayListName } from '../i18n/lists'
import { t, tf } from '../i18n/t'
import type { MessageKey } from '../i18n/messages'
import { isDefaultList } from '../lib/taskLogic'
import type { StatusFilter } from '../types/task'

const STATUS_FILTERS: { id: StatusFilter; label: MessageKey }[] = [
  { id: 'all', label: 'filter.all' },
  { id: 'inProgress', label: 'filter.inProgress' },
  { id: 'today', label: 'filter.today' },
  { id: 'overdue', label: 'filter.overdue' },
  { id: 'completed', label: 'filter.completed' },
]

type FilterNavProps = {
  variant: 'sidebar' | 'chips'
}

// Shows view and list filters as a sidebar on desktop or chips on a phone.
export function FilterNav({ variant }: FilterNavProps) {
  const {
    statusFilter,
    listFilter,
    lists,
    setStatusFilter,
    setListFilter,
    deleteList,
  } = useTodos()

  return (
    <nav className={`filter-nav filter-nav-${variant}`} aria-label={t('nav.views')}>
      <div className="filter-group">
        {variant === 'sidebar' ? <p className="filter-heading">{t('nav.views')}</p> : null}
        <div className="filter-options">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status.id}
              type="button"
              className={statusFilter === status.id ? 'chip is-active' : 'chip'}
              aria-pressed={statusFilter === status.id}
              onClick={() => setStatusFilter(status.id)}
            >
              {t(status.label)}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        {variant === 'sidebar' ? <p className="filter-heading">{t('nav.lists')}</p> : null}
        <div className="filter-options">
          <button
            type="button"
            className={listFilter === 'all' ? 'chip is-active' : 'chip'}
            aria-pressed={listFilter === 'all'}
            onClick={() => setListFilter('all')}
          >
            {t('list.all')}
          </button>
          {lists.map((list) => (
            <div className="list-chip" key={list}>
              <button
                type="button"
                className={listFilter === list ? 'chip is-active' : 'chip'}
                aria-pressed={listFilter === list}
                onClick={() => setListFilter(list)}
              >
                {displayListName(list)}
              </button>
              {isDefaultList(list) ? null : (
                <button
                  type="button"
                  className="list-delete"
                  aria-label={tf('list.delete', { name: displayListName(list) })}
                  onClick={() => deleteList(list)}
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </nav>
  )
}
