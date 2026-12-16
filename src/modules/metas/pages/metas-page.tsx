import React, { useState } from 'react'
import { Link } from 'react-router'

import { AppRoutePath } from '@/shared/enums/routes.enum'
import { financialStorage } from '@/shared/services/financial-storage.service'
import { firebaseAuth, sairDaConta } from '@/shared/services/firebase'
import {
  converterValorMonetario,
  formatarValorMonetarioInput,
  mascararValorMonetario,
} from '@/shared/utils/currency.utils'
import { Capacitor } from '@capacitor/core'
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined'
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined'
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined'
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined'
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

export const MetasPage: React.FC = () => {
  const [, setTick] = useState(0)
  const refresh = () => setTick((t) => t + 1)

  const state = financialStorage.getState()
  const mesAtual = financialStorage.getMesSelecionado()

  const [metaPoupanca, setMetaPoupanca] = useState(
    formatarValorMonetarioInput(mesAtual?.metaPoupanca ?? state.metaPoupancaPadrao),
  )
  const [metaDiaADia, setMetaDiaADia] = useState(
    formatarValorMonetarioInput(mesAtual?.metaDiaADia ?? state.metaDiaADiaPadrao),
  )
  const [sucesso, setSucesso] = useState(false)
  const [openResetConfirm, setOpenResetConfirm] = useState(false)

  const handleSalvarMetas = () => {
    const p = converterValorMonetario(metaPoupanca)
    const d = converterValorMonetario(metaDiaADia)
    if (!Number.isFinite(p) || !Number.isFinite(d) || p < 0 || d < 0) return

    financialStorage.atualizarMetas(mesAtual?.id ?? '', p, d)
    setSucesso(true)
    setTimeout(() => setSucesso(false), 3000)
    refresh()
  }

  const handleResetarDados = () => {
    financialStorage.resetToInitial()
    setOpenResetConfirm(false)
    refresh()
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 800, mx: 'auto' }}>
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 2.5 }}>
        Conta e configurações
      </Typography>

      <Card sx={{ borderRadius: 3, mb: 3 }}>
        <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Minha conta
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {firebaseAuth.currentUser?.email ?? 'Conta conectada'}
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {!Capacitor.isNativePlatform() && (
        <Button
          component={Link}
          to={AppRoutePath.DOWNLOAD}
          variant="outlined"
          startIcon={<DownloadOutlinedIcon />}
          sx={{ mb: 3, borderRadius: 2.5 }}
        >
          Baixar aplicativo Android
        </Button>
      )}

      {sucesso && (
        <Alert severity="success" sx={{ mb: 2.5 }}>
          Metas atualizadas com sucesso!
        </Alert>
      )}

      {/* Card Configuração das Metas */}
      <Card sx={{ borderRadius: 3, mb: 3, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
        <CardContent sx={{ p: 2.5 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            {mesAtual
              ? `Metas do mês (${mesAtual.label}) e padrão`
              : 'Metas padrão para novos meses'}
          </Typography>

          <Stack spacing={2.5}>
            <TextField
              label="Meta de Poupança Acumulada (R$)"
              value={metaPoupanca}
              onChange={(e) => setMetaPoupanca(mascararValorMonetario(e.target.value))}
              required
              error={
                !Number.isFinite(converterValorMonetario(metaPoupanca)) ||
                converterValorMonetario(metaPoupanca) < 0
              }
              fullWidth
              helperText="Objetivo de saldo guardado/projetado para o mês"
              slotProps={{
                input: {
                  startAdornment: <FlagOutlinedIcon sx={{ color: 'primary.main', mr: 1 }} />,
                },
              }}
            />

            <TextField
              label="Meta de Gastos do Dia a Dia (R$)"
              value={metaDiaADia}
              onChange={(e) => setMetaDiaADia(mascararValorMonetario(e.target.value))}
              required
              error={
                !Number.isFinite(converterValorMonetario(metaDiaADia)) ||
                converterValorMonetario(metaDiaADia) < 0
              }
              fullWidth
              helperText="Teto mensal planejado para as pequenas despesas do cotidiano"
              slotProps={{
                input: {
                  startAdornment: <ShoppingBagOutlinedIcon sx={{ color: 'warning.main', mr: 1 }} />,
                },
              }}
            />

            <Button
              variant="contained"
              startIcon={<SaveOutlinedIcon />}
              onClick={handleSalvarMetas}
              disabled={
                !Number.isFinite(converterValorMonetario(metaPoupanca)) ||
                converterValorMonetario(metaPoupanca) < 0 ||
                !Number.isFinite(converterValorMonetario(metaDiaADia)) ||
                converterValorMonetario(metaDiaADia) < 0
              }
              sx={{ alignSelf: 'flex-start' }}
            >
              Salvar Metas
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Importação de backup */}
      <Card sx={{ borderRadius: 3, mb: 3, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
        <CardContent sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <FileUploadOutlinedIcon color="primary" />
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Importar backup
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Restaure dados financeiros a partir de um arquivo JSON de backup.
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button variant="outlined" component="label" startIcon={<FileUploadOutlinedIcon />}>
              Importar Backup JSON
              <input
                type="file"
                hidden
                accept=".json"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    const reader = new FileReader()
                    reader.onload = (event) => {
                      const text = event.target?.result as string
                      if (text) {
                        const ok = financialStorage.importarBackupJson(text)
                        if (ok) {
                          alert('Backup importado com sucesso!')
                          refresh()
                        } else {
                          alert('Arquivo inválido ou corrompido.')
                        }
                      }
                    }
                    reader.readAsText(file)
                  }
                }}
              />
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Resetar Dados */}
      <Card sx={{ borderRadius: 3, border: '1px dashed #d32f2f' }}>
        <CardContent sx={{ p: 2 }}>
          <Typography variant="subtitle2" color="error.main" sx={{ fontWeight: 700, mb: 1 }}>
            Limpar dados financeiros
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Apaga os lançamentos, salários, contas bancárias e metas desta conta. O app continuará
            com o mês atual vazio para você começar do zero.
          </Typography>
          <Button
            variant="outlined"
            color="error"
            startIcon={<RestartAltOutlinedIcon />}
            onClick={() => setOpenResetConfirm(true)}
          >
            Limpar meus dados
          </Button>
        </CardContent>
      </Card>

      {/* Diálogo de Confirmação de Reset */}
      <Dialog open={openResetConfirm} onClose={() => setOpenResetConfirm(false)} maxWidth="xs">
        <DialogTitle>Limpar todos os dados?</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Esta ação não pode ser desfeita. Todos os dados financeiros salvos nesta conta serão
            removidos e substituídos por um estado vazio.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenResetConfirm(false)}>Cancelar</Button>
          <Button variant="contained" color="error" onClick={handleResetarDados}>
            Confirmar e limpar
          </Button>
        </DialogActions>
      </Dialog>
      <Button
        fullWidth
        variant="contained"
        color="error"
        startIcon={<LogoutOutlinedIcon />}
        onClick={() => void sairDaConta()}
        sx={{ mt: 3 }}
      >
        Sair
      </Button>
    </Box>
  )
}

export default MetasPage
