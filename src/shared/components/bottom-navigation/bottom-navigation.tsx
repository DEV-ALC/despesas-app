import { useLocation, useNavigate } from 'react-router'

import { menuItems } from '@/shared/consts/menu-itens.const'
import { AppRoutePath } from '@/shared/enums/routes.enum'
import WidgetsOutlinedIcon from '@mui/icons-material/WidgetsOutlined'
import { alpha, BottomNavigation, BottomNavigationAction, Paper, useTheme } from '@mui/material'

const itens = [
  { href: AppRoutePath.MENU, label: 'Início', icon: WidgetsOutlinedIcon },
  ...menuItems.filter((item) => !item.disabled),
]

const BottomNav = () => {
  const theme = useTheme()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const rotaAtual = itens.find((item) => pathname.startsWith(item.href))?.href ?? false

  return (
    <Paper
      elevation={0}
      sx={{
        flexShrink: 0,
        pb: 'env(safe-area-inset-bottom)',
        boxShadow: `0px -4px 30px 0px ${alpha(theme.palette.common.black, 0.1)}`,
      }}
    >
      <BottomNavigation
        showLabels
        value={rotaAtual}
        onChange={(_event, href: string) => {
          if (href !== pathname) void navigate(href)
        }}
        sx={{
          height: 64,
          '& .MuiBottomNavigationAction-root': {
            minWidth: 0,
            color: theme.palette.text.tertiary,
          },
          '& .MuiBottomNavigationAction-root.Mui-selected': {
            color: theme.palette.primary.main,
          },
          '& .MuiBottomNavigationAction-label.Mui-selected': {
            fontSize: 12,
          },
        }}
      >
        {itens.map((item) => {
          const Icon = item.icon
          return (
            <BottomNavigationAction
              key={item.href}
              value={item.href}
              label={item.label}
              icon={<Icon />}
            />
          )
        })}
      </BottomNavigation>
    </Paper>
  )
}

export default BottomNav
