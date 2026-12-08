import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.despesas.alc',
  appName: 'Despesas & Finanças',
  webDir: 'dist',
  server: {
    errorPath: 'webview-desatualizado.html',
  },
  android: {
    minWebViewVersion: 117,
  },
}

export default config
