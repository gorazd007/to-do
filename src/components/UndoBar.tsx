import { useEffect } from 'react'
import { useTodos } from '../context/useTodos'
import { t } from '../i18n/t'

const UNDO_MS = 5000

// Shows a short undo offer after a task is deleted.
export function UndoBar() {
  const { lastDeleted, undoDelete, dismissUndo } = useTodos()

  useEffect(() => {
    if (!lastDeleted) {
      return
    }

    const timer = window.setTimeout(() => {
      dismissUndo()
    }, UNDO_MS)

    return () => window.clearTimeout(timer)
  }, [lastDeleted, dismissUndo])

  if (!lastDeleted) {
    return null
  }

  return (
    <div className="undo-bar" role="status">
      <span>{t('undo.message')}</span>
      <button type="button" onClick={undoDelete}>
        {t('undo.action')}
      </button>
    </div>
  )
}
