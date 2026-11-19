import '@fontsource/public-sans/300.css'
import '@fontsource/public-sans/400.css'
import '@fontsource/public-sans/500.css'
import '@fontsource/public-sans/700.css'

import { ReactNode } from 'react'

import { MuiThemeProvider } from '@/shared/components/providers/theme-provider'

export default function Providers({ children }: { children: ReactNode }) {
  return <MuiThemeProvider>{children}</MuiThemeProvider>
}
