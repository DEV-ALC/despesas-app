import React, { useState } from 'react'

import { financialStorage } from '@/shared/services/financial-storage.service'
import { formatarMoeda } from '@/shared/utils/currency.utils'
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined'
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined'
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined'
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined'
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined'
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined'
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined'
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
  Divider,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'

export const MetasPage: React.FC = () => {
  const [, setTick] = useState(0)
  const refresh = () => setTick((t) => t + 1)

  const state = financialStorage.getState()
  const mesAtual = financialStorage.getMesSelecionado()

  const [metaPoupanca, setMetaPoupanca] = useState(mesAtual.metaPoupanca.toString())
  const [metaDiaADia, setMetaDiaADia] = useState(mesAtual.metaDiaADia.toString())
  const [sucesso, setSucesso] = useState(false)
  const [openResetConfirm, setOpenResetConfirm] = useState(false)

  const handleSalvarMetas = () => {
    const p = parseFloat(metaPoupanca.replace(',', '.'))
    const d = parseFloat(metaDiaADia.replace(',', '.'))
    if (isNaN(p) || isNaN(d)) return

    financialStorage.atualizarMetas(mesAtual.id, p, d)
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
        Metas & Planejamento Financeiro
      </Typography>

      {sucesso && (
        <Alert severity="success" sx={{ mb: 2.5 }}>
          Metas atualizadas com sucesso!
        </Alert>
      )}

      {/* Card Configuração das Metas */}
      <Card sx={{ borderRadius: 3, mb: 3, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
        <CardContent sx={{ p: 2.5 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            Metas do Mês ({mesAtual.label}) e Padrão
          </Typography>

          <Stack spacing={2.5}>
            <TextField
              label="Meta de Poupança Acumulada (R$)"
              value={metaPoupanca}
              onChange={(e) => setMetaPoupanca(e.target.value)}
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
              onChange={(e) => setMetaDiaADia(e.target.value)}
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
              sx={{ alignSelf: 'flex-start' }}
            >
              Salvar Metas
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Tabela de Evolução das Metas ao Longo do Ano */}
      <Paper sx={{ borderRadius: 3, overflow: 'hidden', mb: 3 }}>
        <Box sx={{ p: 2, bgcolor: 'grey.50', display: 'flex', alignItems: 'center', gap: 1 }}>
          <TrendingUpOutlinedIcon color="primary" />
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Projeção e Desempenho por Mês
          </Typography>
        </Box>
        <Divider />
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.100' }}>
                <TableCell sx={{ fontWeight: 700 }}>Mês</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Saldo Final
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Meta Poupança
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Quanto Falta
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Dia a Dia
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {state.meses.map((m) => {
                const r = financialStorage.calcularResumo(m)
                const selecionado = m.id === mesAtual.id
                return (
                  <TableRow
                    key={m.id}
                    sx={{
                      bgcolor: selecionado ? 'rgba(29, 64, 90, 0.08)' : 'inherit',
                      fontWeight: selecionado ? 700 : 400,
                    }}
                  >
                    <TableCell sx={{ fontWeight: selecionado ? 700 : 500 }}>
                      {m.label} {selecionado && '⭐'}
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        color: r.saldoFinal >= 0 ? 'success.main' : 'error.main',
                        fontWeight: 600,
                      }}
                    >
                      {formatarMoeda(r.saldoFinal)}
                    </TableCell>
                    <TableCell align="right">{formatarMoeda(m.metaPoupanca)}</TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        color: r.faltaPoupanca <= 0 ? 'success.main' : 'warning.dark',
                        fontWeight: 600,
                      }}
                    >
                      {r.faltaPoupanca <= 0 ? 'Atingida 🎉' : formatarMoeda(r.faltaPoupanca)}
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        color: r.saldoDiaADiaRestante < 0 ? 'error.main' : 'text.primary',
                      }}
                    >
                      {formatarMoeda(r.gastoDiaADiaAtual)}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Backup & Exportação */}
      <Card sx={{ borderRadius: 3, mb: 3, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
        <CardContent sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <FileDownloadOutlinedIcon color="primary" />
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Backup e Exportação dos Dados
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Exporte todos os seus dados e lançamentos em formato JSON para salvar uma cópia no seu
            dispositivo ou transferir para outro aparelho.
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button
              variant="contained"
              startIcon={<FileDownloadOutlinedIcon />}
              onClick={() => financialStorage.exportarBackup()}
            >
              Exportar Dados (Backup JSON)
            </Button>

            <Button
              variant="outlined"
              component="label"
              startIcon={<FileUploadOutlinedIcon />}
            >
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
            Restaurar Dados Originais da Planilha
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Esta ação recarrega todos os meses (Abril a Dezembro de 2026), salários e contas a
            partir do arquivo da planilha original.
          </Typography>
          <Button
            variant="outlined"
            color="error"
            startIcon={<RestartAltOutlinedIcon />}
            onClick={() => setOpenResetConfirm(true)}
          >
            Restaurar Dados da Planilha
          </Button>
        </CardContent>
      </Card>

      {/* Diálogo de Confirmação de Reset */}
      <Dialog open={openResetConfirm} onClose={() => setOpenResetConfirm(false)} maxWidth="xs">
        <DialogTitle>Restaurar Dados?</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Tem certeza de que deseja restaurar os dados iniciais da planilha? Qualquer nova conta
            adicionada será redefinida.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenResetConfirm(false)}>Cancelar</Button>
          <Button variant="contained" color="error" onClick={handleResetarDados}>
            Confirmar e Restaurar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default MetasPage
