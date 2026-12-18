import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'

import Providers from '@/app/providers'
import AppRouter from '@/app/router'

const clarityProjectId = import.meta.env.VITE_CLARITY_PROJECT_ID?.trim()

if (clarityProjectId && !('clarity' in window)) {
  type ClarityFunction = ((...args: unknown[]) => void) & { q?: unknown[][] }
  const clarity = ((...args: unknown[]) => {
    ;(clarity.q ??= []).push(args)
  }) as ClarityFunction
  const clarityWindow = window as Window & { clarity?: ClarityFunction }
  clarityWindow.clarity = clarity

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.clarity.ms/tag/${encodeURIComponent(clarityProjectId)}`
  document.head.appendChild(script)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Providers>
        <AppRouter />
      </Providers>
    </BrowserRouter>
  </StrictMode>,
)
