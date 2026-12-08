import { createContext, useContext } from 'react'

export type ThemeMode = 'light' | 'dark'

export type ThemeModeContextValue = {
  mode: ThemeMode
  toggleMode: () => void
}

export const ThemeModeContext = createContext<ThemeModeContextValue>({
  mode: 'light',
  toggleMode: () => undefined,
})

export const useThemeMode = (): ThemeModeContextValue => useContext(ThemeModeContext)
