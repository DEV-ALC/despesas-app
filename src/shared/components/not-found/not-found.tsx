import { Link } from 'react-router'

import { AppRoutePath } from '@/shared/enums/routes.enum'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { styled, useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'

const Img = styled('img')(({ theme }) => ({
  maxWidth: '100%',
  marginTop: theme.spacing(2),
}))

const Error404 = () => {
  const theme = useTheme()

  return (
    <Box
      sx={{
        p: 5,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 2,
      }}
    >
      <Typography variant="h5" color={theme.palette.primary.main}>
        Página não encontrada
      </Typography>
      <Img alt="erro" src="/assets/page-misc-error.png" sx={{ maxHeight: 240 }} />
      <Button variant="contained" component={Link} to={AppRoutePath.MENU}>
        Voltar para a página inicial
      </Button>
    </Box>
  )
}

export default Error404
