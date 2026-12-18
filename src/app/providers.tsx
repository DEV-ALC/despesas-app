import '@fontsource/public-sans/300.css'
import '@fontsource/public-sans/400.css'
import '@fontsource/public-sans/500.css'
import '@fontsource/public-sans/700.css'

import { FormEvent, ReactNode, useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'

import { useThemeMode } from '@/shared/components/providers/theme-mode-context'
import { MuiThemeProvider } from '@/shared/components/providers/theme-provider'
import { APP_VERSION_URL, WEB_APP_URL } from '@/shared/consts/distribution.const'
import { AppRoutePath } from '@/shared/enums/routes.enum'
import { androidAppVersion } from '@/shared/services/android-app-version.service'
import { financialStorage } from '@/shared/services/financial-storage.service'
import { firebaseAuth } from '@/shared/services/firebase'
import { FirebaseAuthentication } from '@capacitor-firebase/authentication'
import { AppLauncher } from '@capacitor/app-launcher'
import { Capacitor } from '@capacitor/core'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'
import AndroidOutlinedIcon from '@mui/icons-material/AndroidOutlined'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import SyncOutlinedIcon from '@mui/icons-material/SyncOutlined'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import WifiOffOutlinedIcon from '@mui/icons-material/WifiOffOutlined'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth'

function GoogleMark() {
  return (
    <Box component="svg" viewBox="0 0 48 48" sx={{ width: 20, height: 20 }} aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.64 5.93c4.46-4.11 7.13-10.16 7.13-17.58Z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.55 2.56 10.78l7.97-6.19Z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.9-5.87l-7.64-5.93c-2.13 1.43-4.86 2.28-8.26 2.28-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
      />
    </Box>
  )
}

const APP_DOWNLOAD_PAGE_URL = (() => {
  try {
    const baseUrl = new URL(WEB_APP_URL)
    baseUrl.pathname = `${baseUrl.pathname.replace(/\/+$/, '')}/`
    baseUrl.search = ''
    baseUrl.hash = ''
    return new URL(AppRoutePath.DOWNLOAD.slice(1), baseUrl).toString()
  } catch {
    return ''
  }
})()

function LoginScreen({ onAuthenticated }: { onAuthenticated: () => void }) {
  const { mode, toggleMode } = useThemeMode()
  const [creatingAccount, setCreatingAccount] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const handleAuthentication = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (creatingAccount) {
        await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password)
      } else {
        await signInWithEmailAndPassword(firebaseAuth, email.trim(), password)
      }
      onAuthenticated()
    } catch (cause) {
      console.error('Erro de autenticação Firebase', cause)
      setError(
        creatingAccount
          ? 'Não foi possível criar a conta. Verifique o e-mail e use uma senha com pelo menos 6 caracteres.'
          : 'E-mail ou senha incorretos. Confira os dados ou crie sua conta.',
      )
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setError('')
    setLoading(true)
    const provider = new GoogleAuthProvider()
    provider.setCustomParameters({ prompt: 'select_account' })

    try {
      if (Capacitor.isNativePlatform()) {
        const result = await FirebaseAuthentication.signInWithGoogle()
        const idToken = result.credential?.idToken
        if (!idToken) throw new Error('O login nativo não retornou um token de identificação.')

        await signInWithCredential(firebaseAuth, GoogleAuthProvider.credential(idToken))
      } else {
        await signInWithPopup(firebaseAuth, provider)
      }
      onAuthenticated()
    } catch (cause) {
      console.error('Erro ao entrar com Google', cause)
      const code = (cause as { code?: string }).code
      if (code === 'SIGN_IN_CANCELED' || code === 'auth/popup-closed-by-user') {
        setError('')
      } else if (code === 'auth/operation-not-allowed') {
        setError('Ative o provedor Google em Authentication > Sign-in method no Firebase Console.')
      } else if (code === 'auth/unauthorized-domain') {
        setError(
          'Autorize este domínio em Authentication > Settings > Authorized domains no Firebase.',
        )
      } else if (Capacitor.isNativePlatform()) {
        setError(
          'Não foi possível entrar com Google. Confira o provedor Google e a configuração Android do Firebase (google-services.json e SHA-1).',
        )
      } else if (code !== 'auth/popup-closed-by-user') {
        setError('Não foi possível entrar com Google. Tente novamente ou use e-mail e senha.')
      }
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        placeItems: 'center',
        p: { xs: 2, sm: 4 },
        position: 'relative',
        overflow: 'hidden',
        background:
          mode === 'dark'
            ? 'linear-gradient(135deg, #10171D 0%, #17212A 52%, #202D37 100%)'
            : 'linear-gradient(135deg, #eef4f7 0%, #f8fafb 52%, #e4edf2 100%)',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          width: 340,
          height: 340,
          borderRadius: '50%',
          bgcolor: 'rgba(76, 126, 156, 0.12)',
          filter: 'blur(2px)',
          top: -180,
          right: -100,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          width: 280,
          height: 280,
          borderRadius: '50%',
          bgcolor: 'rgba(29, 64, 90, 0.08)',
          bottom: -150,
          left: -100,
        }}
      />

      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 960,
          minHeight: { sm: 570 },
          borderRadius: { xs: 4, sm: 6 },
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '0.9fr 1.1fr' },
          position: 'relative',
          boxShadow:
            mode === 'dark'
              ? '0 24px 80px rgba(0, 0, 0, 0.42)'
              : '0 24px 80px rgba(21, 50, 77, 0.14)',
        }}
      >
        <IconButton
          onClick={toggleMode}
          aria-label={mode === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
          sx={{ position: 'absolute', top: 12, right: 12, zIndex: 2, color: 'primary.main' }}
        >
          {mode === 'dark' ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
        </IconButton>
        <Box
          sx={{
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            justifyContent: 'space-between',
            p: 5,
            color: '#fff',
            background: 'linear-gradient(150deg, #244c67 0%, #15324d 72%, #10293e 100%)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              width: 300,
              height: 300,
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '50%',
              right: -130,
              bottom: 20,
              '&::after': {
                content: '""',
                position: 'absolute',
                inset: 28,
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '50%',
              },
            }}
          />
          <Stack direction="row" spacing={1.5} sx={{ position: 'relative', alignItems: 'center' }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                display: 'grid',
                placeItems: 'center',
                borderRadius: 2.5,
                bgcolor: 'rgba(255,255,255,0.14)',
              }}
            >
              <AccountBalanceWalletOutlinedIcon />
            </Box>
            <Typography sx={{ fontWeight: 700 }}>Despesas & Finanças</Typography>
          </Stack>

          <Box sx={{ position: 'relative', mb: 5 }}>
            <Typography variant="h3" sx={{ fontWeight: 700, fontSize: 36, lineHeight: 1.2, mb: 2 }}>
              Mais clareza para cuidar do seu dinheiro.
            </Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.74)', lineHeight: 1.7 }}>
              Organize suas despesas, acompanhe suas metas e tenha seus dados sempre à mão.
            </Typography>
          </Box>

          <Typography
            variant="caption"
            sx={{ color: 'rgba(255,255,255,0.55)', position: 'relative' }}
          >
            Seu planejamento financeiro, em um só lugar.
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: { xs: 3, sm: 6 },
          }}
        >
          <Stack
            component="form"
            onSubmit={handleAuthentication}
            spacing={2.25}
            sx={{ width: '100%', maxWidth: 390 }}
          >
            <Box
              sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 1.25, mb: 1 }}
            >
              <AccountBalanceWalletOutlinedIcon color="primary" />
              <Typography sx={{ fontWeight: 700, color: 'primary.main' }}>
                Despesas & Finanças
              </Typography>
            </Box>

            <Box sx={{ mb: 0.5 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.75 }}>
                {creatingAccount ? 'Crie sua conta' : 'Boas-vindas'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {creatingAccount
                  ? 'Cadastre-se para salvar e sincronizar seus dados.'
                  : 'Entre para acessar seu planejamento financeiro.'}
              </Typography>
            </Box>

            {error && (
              <Alert severity="error" sx={{ borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <TextField
              label="E-mail"
              type="email"
              autoComplete="email"
              required
              fullWidth
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={loading}
            />
            <TextField
              label="Senha"
              type={showPassword ? 'text' : 'password'}
              autoComplete={creatingAccount ? 'new-password' : 'current-password'}
              required
              fullWidth
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={loading}
              slotProps={{
                htmlInput: { minLength: 6 },
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                        onClick={() => setShowPassword((visible) => !visible)}
                        edge="end"
                        disabled={loading}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ py: 1.25, borderRadius: 2.5 }}
            >
              {loading ? (
                <CircularProgress size={23} color="inherit" />
              ) : creatingAccount ? (
                'Criar conta'
              ) : (
                'Entrar'
              )}
            </Button>

            <Divider sx={{ color: 'text.secondary', fontSize: 12 }}>ou continue com</Divider>
            <Button
              type="button"
              variant="outlined"
              size="large"
              onClick={() => void handleGoogleSignIn()}
              disabled={loading}
              startIcon={<GoogleMark />}
              sx={{
                py: 1.1,
                borderRadius: 2.5,
                borderColor: 'rgba(29,64,90,0.2)',
                color: 'text.primary',
              }}
            >
              Entrar com Google
            </Button>

            <Box sx={{ textAlign: 'center', pt: 0.5 }}>
              <Typography component="span" variant="body2" color="text.secondary">
                {creatingAccount ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'}{' '}
              </Typography>
              <Button
                type="button"
                size="small"
                onClick={() => {
                  setCreatingAccount((value) => !value)
                  setError('')
                }}
                disabled={loading}
                sx={{ textTransform: 'none', fontWeight: 700, minWidth: 0, p: 0.25 }}
              >
                {creatingAccount ? 'Entrar' : 'Criar conta'}
              </Button>
            </Box>

            {!Capacitor.isNativePlatform() && (
              <Button
                component={Link}
                to={AppRoutePath.DOWNLOAD}
                variant="text"
                startIcon={<AndroidOutlinedIcon />}
                sx={{ alignSelf: 'center', textTransform: 'none' }}
              >
                Baixar o aplicativo Android
              </Button>
            )}
          </Stack>
        </Box>
      </Paper>
    </Box>
  )
}

export default function Providers({ children }: { children: ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [ready, setReady] = useState(false)
  const [signedIn, setSignedIn] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [authError, setAuthError] = useState('')
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  )
  const [syncError, setSyncError] = useState('')
  const [retrying, setRetrying] = useState(false)
  const [updateAvailable, setUpdateAvailable] = useState<{
    versionName: string
    versionCode: number
  } | null>(null)

  const checkAppVersion = useCallback(async () => {
    if (!Capacitor.isNativePlatform() || !APP_VERSION_URL) return

    try {
      const [installed, response] = await Promise.all([
        androidAppVersion.getInfo(),
        fetch(`${APP_VERSION_URL}?t=${Date.now()}`, { cache: 'no-store' }),
      ])
      if (!response.ok) return

      const published = (await response.json()) as {
        'versao-app'?: unknown
        versionCode?: unknown
      }
      if (
        typeof published.versionCode !== 'number' ||
        !Number.isInteger(published.versionCode) ||
        typeof published['versao-app'] !== 'string' ||
        published.versionCode <= installed.versionCode
      ) {
        return
      }

      const dismissedCode = Number(
        localStorage.getItem('android-update-dismissed-version-code') || 0,
      )
      if (published.versionCode > dismissedCode) {
        setUpdateAvailable({
          versionName: published['versao-app'],
          versionCode: published.versionCode,
        })
      }
    } catch {
      // A versão publicada é uma informação opcional e não bloqueia o início do app.
    }
  }, [])

  useEffect(() => {
    const initialCheck = window.setTimeout(() => void checkAppVersion(), 0)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') void checkAppVersion()
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      window.clearTimeout(initialCheck)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [checkAppVersion])

  const dismissUpdate = () => {
    if (updateAvailable) {
      localStorage.setItem(
        'android-update-dismissed-version-code',
        String(updateAvailable.versionCode),
      )
    }
    setUpdateAvailable(null)
  }

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    const handleSyncStatus = (event: Event) => {
      const detail = (event as CustomEvent<{ status: 'ok' | 'erro'; mensagem?: string }>).detail
      setSyncError(
        detail.status === 'erro'
          ? (detail.mensagem ?? 'Falha ao sincronizar com o Firestore.')
          : '',
      )
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    window.addEventListener('financial-sync-status', handleSyncStatus)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('financial-sync-status', handleSyncStatus)
    }
  }, [])

  useEffect(
    () =>
      onAuthStateChanged(firebaseAuth, async (user) => {
        setLoadingData(true)
        setAuthError('')
        try {
          if (user) await financialStorage.carregarDadosRemotos(user.uid)
          else financialStorage.desvincularUsuario()
          setSignedIn(!!user)
        } catch (cause) {
          console.error('Erro ao carregar dados do Firebase', cause)
          setAuthError(
            'Não foi possível carregar os dados. Confira se o Firestore está ativo e tente novamente.',
          )
          setSignedIn(false)
        } finally {
          setReady(true)
          setLoadingData(false)
        }
      }),
    [],
  )

  const handleRetryConnection = async () => {
    if (!navigator.onLine) return
    setRetrying(true)
    setAuthError('')
    if (!syncError) setLoadingData(true)

    try {
      if (syncError) {
        await financialStorage.sincronizarAgora()
      } else if (firebaseAuth.currentUser) {
        await financialStorage.carregarDadosRemotos(firebaseAuth.currentUser.uid)
        setSignedIn(true)
      }
    } catch (cause) {
      console.error('Falha ao tentar sincronizar novamente', cause)
      setAuthError(
        'Ainda não foi possível sincronizar com o Firestore. Verifique a conexão e tente novamente.',
      )
    } finally {
      if (!syncError) setLoadingData(false)
      setRetrying(false)
    }
  }

  const bloqueioMensagem = !isOnline
    ? 'Sem conexão com a internet. Os dados financeiros não serão exibidos nem salvos enquanto o app estiver offline.'
    : syncError || (firebaseAuth.currentUser ? authError : '')

  return (
    <MuiThemeProvider>
      {!Capacitor.isNativePlatform() && location.pathname === AppRoutePath.DOWNLOAD ? (
        children
      ) : bloqueioMensagem ? (
        <Box
          sx={{
            minHeight: '100dvh',
            display: 'grid',
            placeItems: 'center',
            p: 3,
            bgcolor: '#f4f7f9',
          }}
        >
          <Paper
            elevation={0}
            sx={{
              width: '100%',
              maxWidth: 440,
              p: { xs: 3, sm: 4 },
              borderRadius: 4,
              textAlign: 'center',
            }}
          >
            <Box
              sx={{
                width: 56,
                height: 56,
                mx: 'auto',
                mb: 2,
                display: 'grid',
                placeItems: 'center',
                borderRadius: '50%',
                bgcolor: 'rgba(29,64,90,0.08)',
                color: 'primary.main',
              }}
            >
              {isOnline ? (
                <SyncOutlinedIcon fontSize="large" />
              ) : (
                <WifiOffOutlinedIcon fontSize="large" />
              )}
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              {isOnline ? 'Não foi possível sincronizar' : 'Conexão necessária'}
            </Typography>
            <Alert severity={isOnline ? 'error' : 'warning'} sx={{ mb: 2, textAlign: 'left' }}>
              {bloqueioMensagem}
            </Alert>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              Para evitar mostrar alterações que ainda não foram salvas, o app ficará bloqueado até
              a sincronização funcionar.
            </Typography>
            <Button
              variant="contained"
              startIcon={
                retrying ? <CircularProgress size={18} color="inherit" /> : <SyncOutlinedIcon />
              }
              onClick={() => void handleRetryConnection()}
              disabled={!isOnline || retrying}
              fullWidth
              sx={{ borderRadius: 2.5, py: 1.1 }}
            >
              {retrying ? 'Sincronizando…' : 'Tentar novamente'}
            </Button>
          </Paper>
        </Box>
      ) : loadingData || !ready ? (
        <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}>
          <CircularProgress />
        </Box>
      ) : signedIn ? (
        children
      ) : (
        <LoginScreen onAuthenticated={() => setLoadingData(true)} />
      )}
      {authError && !signedIn && ready && (
        <Box sx={{ position: 'fixed', bottom: 12, left: 12, right: 12, maxWidth: 460, mx: 'auto' }}>
          <Alert severity="error">{authError}</Alert>
        </Box>
      )}
      <Dialog open={Boolean(updateAvailable)} onClose={dismissUpdate} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Nova versão disponível</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            A versão {updateAvailable?.versionName} do aplicativo já pode ser baixada.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={dismissUpdate}>Agora não</Button>
          <Button
            variant="contained"
            disabled={Capacitor.isNativePlatform() && !APP_DOWNLOAD_PAGE_URL}
            onClick={() => {
              dismissUpdate()
              if (Capacitor.isNativePlatform()) {
                void AppLauncher.openUrl({ url: APP_DOWNLOAD_PAGE_URL }).catch((cause) => {
                  console.error('Não foi possível abrir a página de download', cause)
                })
              } else {
                void navigate(AppRoutePath.DOWNLOAD)
              }
            }}
          >
            Ver atualização
          </Button>
        </DialogActions>
      </Dialog>
    </MuiThemeProvider>
  )
}
