import { registerPlugin } from '@capacitor/core'

export type InstalledAndroidAppVersion = {
  versionName: string
  versionCode: number
}

type AndroidAppVersionPlugin = {
  getInfo(): Promise<InstalledAndroidAppVersion>
}

export const androidAppVersion = registerPlugin<AndroidAppVersionPlugin>('AndroidAppVersion')
