import { ReactNode } from 'react'

import MobileAppBar from '@/shared/components/appbar/appbar'
import BottomNav from '@/shared/components/bottom-navigation/bottom-navigation'
import Box from '@mui/material/Box'
import { useTheme } from '@mui/material/styles'

type AppLayoutProps = {
  children: ReactNode
}

const AppLayout = ({ children }: AppLayoutProps) => {
  const theme = useTheme()
  return (
    <Box
      component="main"
      sx={{
        height: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: theme.palette.background.paper,
      }}
    >
      <Box
        sx={{
          flexShrink: 0,
          position: 'relative',
          zIndex: 1,
          px: '26px',
          pt: 'calc(16px + env(safe-area-inset-top))',
        }}
      >
        <MobileAppBar />
      </Box>
      <Box
        className="app-content"
        sx={{
          flex: 1,
          overflowY: 'auto',
          minHeight: 0,
        }}
      >
        {children}
      </Box>
      <BottomNav />
    </Box>
  )
}

export default AppLayout
