import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadTheme, resolveTheme, saveTheme } from '../lib/storage'
import type { ThemeName } from '../types/task'
import { ThemeContext } from './theme-context'

type ThemeProviderProps = {
  children: ReactNode
}

// Reads the system color scheme preference.
function prefersDarkScheme(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

// Applies the theme to the document so CSS variables can switch.
function applyTheme(theme: ThemeName): void {
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
}

// Provides the current theme and a toggle that persists the choice.
export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = useState<ThemeName>(() =>
    resolveTheme(loadTheme(), prefersDarkScheme()),
  )

  useEffect(() => {
    applyTheme(theme)
    saveTheme(theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'))
  }, [])

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
