import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'

import Providers from '@/app/providers'
import AppRouter from '@/app/router'
import { Capacitor } from '@capacitor/core'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Providers>
        <AppRouter />
      </Providers>
    </BrowserRouter>
  </StrictMode>,
)

const webClarityProjectId = import.meta.env.VITE_CLARITY_PROJECT_ID?.trim()
if (Capacitor.getPlatform() === 'web' && webClarityProjectId && !('clarity' in window)) {
  type ClarityFunction = ((...args: unknown[]) => void) & { q?: unknown[][] }
  const clarity = ((...args: unknown[]) => {
    ;(clarity.q ??= []).push(args)
  }) as ClarityFunction
  ;(window as Window & { clarity?: ClarityFunction }).clarity = clarity

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.clarity.ms/tag/${encodeURIComponent(webClarityProjectId)}`
  document.head.appendChild(script)
}
