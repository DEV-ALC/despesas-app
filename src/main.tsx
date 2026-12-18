import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'

import Providers from '@/app/providers'
import AppRouter from '@/app/router'
import { Capacitor } from '@capacitor/core'

type CordovaClarityPlugin = {
  LogLevel?: { None?: string }
  initialize: (
    projectId: string,
    onSuccess: (message: string) => void,
    onError: (message: string) => void,
    config: { isIonic: boolean; logLevel?: string },
  ) => void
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

const webClarityProjectId = import.meta.env.VITE_CLARITY_PROJECT_ID?.trim()
const androidClarityProjectId = import.meta.env.VITE_CLARITY_ANDROID_PROJECT_ID?.trim()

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

if (Capacitor.getPlatform() === 'android' && androidClarityProjectId) {
  let initialized = false
  const initializeNativeClarity = () => {
    const nativeClarity = (window as Window & { ClarityPlugin?: CordovaClarityPlugin })
      .ClarityPlugin
    if (!nativeClarity || initialized) return
    initialized = true

    try {
      nativeClarity.initialize(
        androidClarityProjectId,
        () => undefined,
        (message) => console.warn('Clarity Android não iniciou:', message),
        { isIonic: true, logLevel: nativeClarity.LogLevel?.None },
      )
    } catch (cause) {
      console.warn('Clarity Android não iniciou:', cause)
    }
  }

  document.addEventListener('deviceready', initializeNativeClarity, { once: true })
  window.setTimeout(initializeNativeClarity, 0)
}
