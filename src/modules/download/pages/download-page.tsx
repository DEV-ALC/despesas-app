import { Link } from 'react-router'

import { APP_DOWNLOAD_URL, WEB_APP_URL } from '@/shared/consts/distribution.const'
import { AppRoutePath } from '@/shared/enums/routes.enum'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'
import AndroidOutlinedIcon from '@mui/icons-material/AndroidOutlined'
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined'
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined'
import LanguageOutlinedIcon from '@mui/icons-material/LanguageOutlined'
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined'
import { Box, Button, Card, CardContent, Chip, Stack, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'

export default function DownloadPage() {
  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        placeItems: 'center',
        p: { xs: 2, sm: 4 },
        bgcolor: 'background.default',
        backgroundImage: (theme) =>
          theme.palette.mode === 'dark'
            ? `radial-gradient(ellipse at top left, ${alpha(theme.palette.primary.main, 0.2)} 0%, transparent 55%), linear-gradient(145deg, ${theme.palette.background.default} 0%, ${theme.palette.background.paper} 100%)`
            : 'linear-gradient(145deg, #eff5f8 0%, #f7f9fa 55%, #eaf0f4 100%)',
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 760 }}>
        <Stack direction="row" spacing={1.5} sx={{ mb: 3, alignItems: 'center' }}>
          <Box
            sx={{
              width: 46,
              height: 46,
              borderRadius: 3,
              display: 'grid',
              placeItems: 'center',
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              boxShadow: '0 8px 20px rgba(29,64,90,0.2)',
            }}
          >
            <AccountBalanceWalletOutlinedIcon />
          </Box>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'primary.main' }}>
              Despesas &amp; Finanças
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Seu planejamento financeiro em um só lugar
            </Typography>
          </Box>
        </Stack>

        <Card
          sx={{ overflow: 'hidden', borderRadius: 5, boxShadow: '0 20px 55px rgba(19,48,69,0.12)' }}
        >
          <Box
            sx={{
              px: { xs: 3, sm: 5 },
              py: { xs: 4, sm: 5 },
              color: 'common.white',
              background: 'linear-gradient(125deg, #244c67 0%, #15324d 70%, #10293e 100%)',
            }}
          >
            <Chip
              size="small"
              label="Acompanhe suas finanças onde estiver"
              sx={{ mb: 2, color: 'white', bgcolor: 'rgba(255,255,255,0.15)' }}
            />
            <Typography variant="h4" sx={{ fontWeight: 800, lineHeight: 1.15, mb: 1.5 }}>
              Escolha como quer acessar
            </Typography>
            <Typography sx={{ maxWidth: 540, color: 'rgba(255,255,255,0.78)', lineHeight: 1.7 }}>
              Use o aplicativo Android no celular ou abra sua carteira diretamente no navegador.
            </Typography>
          </Box>

          <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
            <Stack spacing={2}>
              <Card variant="outlined" sx={{ borderRadius: 3, borderColor: 'divider' }}>
                <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    sx={{
                      alignItems: { xs: 'stretch', sm: 'center' },
                      justifyContent: 'space-between',
                    }}
                  >
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                      <AndroidOutlinedIcon color="primary" sx={{ fontSize: 32 }} />
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 750 }}>
                          Aplicativo Android
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Baixe a versão mais recente para instalar no celular.
                        </Typography>
                      </Box>
                    </Stack>
                    <Button
                      component="a"
                      href={APP_DOWNLOAD_URL}
                      variant="contained"
                      size="large"
                      startIcon={<DownloadOutlinedIcon />}
                      disabled={!APP_DOWNLOAD_URL}
                      sx={{ flexShrink: 0, borderRadius: 2.5, px: 2.5 }}
                    >
                      Baixar APK
                    </Button>
                  </Stack>
                </CardContent>
              </Card>

              <Card variant="outlined" sx={{ borderRadius: 3, borderColor: 'divider' }}>
                <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    sx={{
                      alignItems: { xs: 'stretch', sm: 'center' },
                      justifyContent: 'space-between',
                    }}
                  >
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                      <LanguageOutlinedIcon color="primary" sx={{ fontSize: 30 }} />
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 750 }}>
                          Versão web
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Acesse sem instalar nada.
                        </Typography>
                      </Box>
                    </Stack>
                    <Button
                      component="a"
                      href={WEB_APP_URL}
                      variant="outlined"
                      size="large"
                      endIcon={<OpenInNewOutlinedIcon />}
                      sx={{ flexShrink: 0, borderRadius: 2.5, px: 2.5 }}
                    >
                      Abrir web
                    </Button>
                  </Stack>
                </CardContent>
              </Card>

              <Typography variant="caption" color="text.secondary" sx={{ px: 0.5 }}>
                No Android, talvez seja necessário autorizar a instalação de aplicativos baixados
                pelo navegador.
              </Typography>

              <Button
                component={Link}
                to={AppRoutePath.LOGIN}
                color="inherit"
                startIcon={<ArrowBackOutlinedIcon />}
                sx={{ alignSelf: 'flex-start', mt: 0.5 }}
              >
                Voltar ao app
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Box>
  )
}
