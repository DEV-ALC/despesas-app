import { ReactNode } from 'react'
import { useNavigate } from 'react-router'

import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew'
import { Box, IconButton, Typography, useTheme } from '@mui/material'

type MainLayoutProps = {
  title?: string
  children: ReactNode
  icon?: ReactNode
  arrowBack?: boolean
  fillHeight?: boolean
}

export function MainLayout({
  title,
  children,
  icon,
  arrowBack = false,
  fillHeight = false,
}: MainLayoutProps) {
  const theme = useTheme()
  const navigate = useNavigate()

  return (
    <Box
      sx={{
        height: fillHeight ? '100%' : 'auto',
        maxWidth: '100vw',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: theme.palette.background.paper,
        p: '26px',
        pt: 2,
      }}
    >
      <Box
        sx={{
          display: title || icon || arrowBack ? 'flex' : 'none',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          mb: 2,
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <IconButton
            onClick={() => void navigate(-1)}
            size="small"
            sx={{
              display: arrowBack ? 'flex' : 'none',
              border: 2,
              borderRadius: '50%',
              color: theme.palette.primary.dark,
            }}
          >
            <ArrowBackIosNewIcon fontSize="small" sx={{ color: theme.palette.primary.main }} />
          </IconButton>
          <Typography
            sx={{ display: title ? 'flex' : 'none', userSelect: 'none' }}
            variant="body1"
            color={theme.palette.primary.main}
          >
            {title}
          </Typography>
        </Box>
        {icon}
      </Box>
      <Box
        sx={fillHeight ? { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' } : {}}
      >
        {children}
      </Box>
    </Box>
  )
}
