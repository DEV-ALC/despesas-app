import { APP_NAME } from '@/shared/consts/app.const'
import { financialStorage } from '@/shared/services/financial-storage.service'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined'
import { Box, IconButton, Tooltip, Typography, useTheme } from '@mui/material'

const MobileAppBar = () => {
  const theme = useTheme()

  const handleExport = () => {
    financialStorage.exportarBackup()
  }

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
        <Tooltip title="Exportar dados (Backup JSON)">
          <IconButton size="small" onClick={handleExport} color="primary" sx={{ p: 0.5 }}>
            <FileDownloadOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        <Typography
          variant="caption"
          sx={{
            bgcolor: 'primary.light',
            color: '#fff',
            px: 1,
            py: 0.25,
            borderRadius: 1.5,
            fontWeight: 700,
            fontSize: 10,
          }}
        >
          PROJEÇÃO
        </Typography>
      </Box>
    </Box>
  )
}

export default MobileAppBar
