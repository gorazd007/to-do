import { useTheme } from '../context/useTheme'
import { t } from '../i18n/t'

// Switches between light and dark theme.
export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const nextIsDark = theme === 'light'

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label={nextIsDark ? t('theme.toDark') : t('theme.toLight')}
    >
      <span aria-hidden="true">{nextIsDark ? '☾' : '☀'}</span>
      <span>{nextIsDark ? t('theme.dark') : t('theme.light')}</span>
    </button>
  )
}
