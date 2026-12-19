import { useContext } from 'react'
import { ThemeContext } from './theme-context'

// Reads the theme store. Must be used under ThemeProvider.
export function useTheme() {
  const value = useContext(ThemeContext)
  if (!value) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return value
}
