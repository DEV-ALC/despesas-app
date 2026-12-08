import { FirebaseAuthentication } from '@capacitor-firebase/authentication'
import { Capacitor } from '@capacitor/core'
import { initializeApp } from 'firebase/app'
import {
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
  signOut as firebaseSignOut,
} from 'firebase/auth'
import { initializeFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const missingConfig = Object.entries(firebaseConfig).find(([, value]) => !value)

if (missingConfig) {
  throw new Error(`Configuração Firebase ausente: ${missingConfig[0]}`)
}

const firebaseApp = initializeApp(firebaseConfig)

export const firebaseAuth = Capacitor.isNativePlatform()
  ? initializeAuth(firebaseApp, { persistence: indexedDBLocalPersistence })
  : getAuth(firebaseApp)

export async function sairDaConta(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await FirebaseAuthentication.signOut().catch(() => undefined)
  }

  await firebaseSignOut(firebaseAuth)
}

export const firestore = initializeFirestore(firebaseApp, {
  ignoreUndefinedProperties: true,
})
