import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.despesas.alc',
  appName: 'Despesas & Finanças',
  webDir: 'dist',
  plugins: {
    FirebaseAuthentication: {
      providers: ['google.com'],
    },
  },
  server: {
    errorPath: 'webview-desatualizado.html',
  },
  android: {
    minWebViewVersion: 117,
  },
}

export default config
