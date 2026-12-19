import { useState } from 'react'
import './App.css'
import { AppHeader } from './components/AppHeader'
import { FilterNav } from './components/FilterNav'
import { NewListForm } from './components/NewListForm'
import { TaskForm } from './components/TaskForm'
import { TaskList } from './components/TaskList'
import { UndoBar } from './components/UndoBar'
import { LanguageProvider } from './context/LanguageProvider'
import { ThemeProvider } from './context/ThemeProvider'
import { TodoProvider } from './context/TodoProvider'
import { useLanguage } from './context/useLanguage'
import { t } from './i18n/t'

// Main layout: desktop sidebar plus a phone-friendly composer.
function AppShell() {
  const [composerOpen, setComposerOpen] = useState(false)
  // Re-render translated labels when the language changes.
  useLanguage()

  return (
    <div className="app">
      <AppHeader />
      <div className="app-body">
        <aside className="app-sidebar">
          <FilterNav variant="sidebar" />
          <NewListForm />
        </aside>
        <main className="app-main">
          <div className="mobile-filters">
            <FilterNav variant="chips" />
            <NewListForm />
          </div>
          <div className="desktop-composer">
            <TaskForm />
          </div>
          <TaskList />
        </main>
      </div>

      <button
        type="button"
        className="fab"
        onClick={() => setComposerOpen(true)}
      >
        {t('form.open')}
      </button>

      {composerOpen ? (
        <div className="composer-sheet" role="dialog" aria-modal="true">
          <button
            type="button"
            className="composer-backdrop"
            aria-label={t('form.cancel')}
            onClick={() => setComposerOpen(false)}
          />
          <div className="composer-panel">
            <TaskForm autoFocus onAdded={() => setComposerOpen(false)} />
            <button
              type="button"
              className="composer-close"
              onClick={() => setComposerOpen(false)}
            >
              {t('form.cancel')}
            </button>
          </div>
        </div>
      ) : null}

      <UndoBar />
    </div>
  )
}

// Wraps the app in language, theme, and to-do stores.
export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <TodoProvider>
          <AppShell />
        </TodoProvider>
      </ThemeProvider>
    </LanguageProvider>
  )
}
