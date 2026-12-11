import { useCallback, useEffect, useState } from 'react'

// Only a theme the visitor picks with the toggle is saved. The older key was also written on every
// page load, so it could hold "light" without anyone choosing it; it is ignored and cleared.
const STORAGE_KEY = 'portfolio-theme-choice'
const OLD_KEY = 'portfolio-theme'

function getInitialTheme() {
  if (typeof window === 'undefined') return 'dark'
  try {
    localStorage.removeItem(OLD_KEY)
    return localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

/** Dark by default. Toggles the `.dark` class on <html> and remembers a choice made with the toggle. */
export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // Storage can be blocked; the choice then lasts for this visit only
      }
      return next
    })
  }, [])

  return { theme, isDark: theme === 'dark', setTheme, toggleTheme }
}
