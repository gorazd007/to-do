import { useTodos } from '../context/useTodos'
import { t, tf } from '../i18n/t'
import { LanguageToggle } from './LanguageToggle'
import { ThemeToggle } from './ThemeToggle'

// Top bar with title, search, language switch, open count, and theme switch.
export function AppHeader() {
  const { query, setQuery, openCount } = useTodos()

  return (
    <header className="app-header">
      <div className="app-brand">
        <h1>{t('app.title')}</h1>
        <p>{tf('count.open', { count: String(openCount) })}</p>
      </div>
      <label className="search-field">
        <span className="sr-only">{t('header.search')}</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('header.searchPlaceholder')}
        />
      </label>
      <div className="header-actions">
        <LanguageToggle />
        <ThemeToggle />
      </div>
    </header>
  )
}
