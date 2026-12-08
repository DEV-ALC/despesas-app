import { useNavigate } from 'react-router'

import { useThemeMode } from '@/shared/components/providers/theme-mode-context'
import { APP_NAME } from '@/shared/consts/app.const'
import { AppRoutePath } from '@/shared/enums/routes.enum'
import { firebaseAuth } from '@/shared/services/firebase'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import { Avatar, Box, IconButton, Tooltip, Typography, useTheme } from '@mui/material'

const MobileAppBar = () => {
  const theme = useTheme()
  const navigate = useNavigate()
  const { mode, toggleMode } = useThemeMode()
  const initial = (firebaseAuth.currentUser?.displayName || firebaseAuth.currentUser?.email || '')
    .trim()
    .charAt(0)
    .toLocaleUpperCase('pt-BR')

  return (
    <Box
      sx={{
        display: 'flex',
        backgroundColor: theme.palette.background.paper,
        borderRadius: 3,
        boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
        height: '48px',
        alignItems: 'center',
        justifyContent: 'space-between',
        py: 1,
        px: 2,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <AccountBalanceWalletOutlinedIcon color="primary" sx={{ fontSize: 24 }} />
        <Typography
          variant="subtitle1"
          sx={{ fontWeight: 800, color: theme.palette.primary.main, letterSpacing: -0.3 }}
        >
          {APP_NAME}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Tooltip title={mode === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}>
          <IconButton
            size="small"
            onClick={toggleMode}
            color="primary"
            sx={{ p: 0.5 }}
            aria-label={mode === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
          >
            {mode === 'dark' ? (
              <LightModeOutlinedIcon fontSize="small" />
            ) : (
              <DarkModeOutlinedIcon fontSize="small" />
            )}
          </IconButton>
        </Tooltip>

        <Tooltip title="Minha conta">
          <IconButton
            size="small"
            onClick={() => void navigate(AppRoutePath.ACCOUNT)}
            color="primary"
            sx={{ p: 0.5, minWidth: 36, minHeight: 36 }}
            aria-label="Abrir minha conta"
          >
            <Avatar
              sx={{
                width: 30,
                height: 30,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              {initial || <AccountCircleOutlinedIcon fontSize="small" />}
            </Avatar>
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  )
}

export default MobileAppBar
