import { useEffect, useMemo, useState } from 'react'

import { ThemeMode, ThemeModeContext } from '@/shared/components/providers/theme-mode-context'
import { darkTheme } from '@/themes/dark'
import { lightTheme } from '@/themes/light'
import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'

const THEME_STORAGE_KEY = 'despesas_pessoais_tema'

const carregarModoInicial = (): ThemeMode => {
  if (typeof window === 'undefined') return 'light'
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function MuiThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(carregarModoInicial)

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode)
    } catch {
      // O tema permanece ativo na sessão mesmo se o armazenamento não estiver disponível.
    }
  }, [mode])

  const contextValue = useMemo(
    () => ({
      mode,
      toggleMode: () => setMode((current) => (current === 'light' ? 'dark' : 'light')),
    }),
    [mode],
  )

  return (
    <ThemeModeContext.Provider value={contextValue}>
      <ThemeProvider theme={mode === 'dark' ? darkTheme : lightTheme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  )
}
