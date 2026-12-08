import React, { useState } from 'react'

import { ContaBancaria, SalarioEntrada } from '@/shared/models/financial.model'
import { financialStorage } from '@/shared/services/financial-storage.service'
import {
  converterValorMonetario,
  formatarMoeda,
  formatarValorMonetarioInput,
  mascararMesAno,
  mascararValorMonetario,
  validarMesAno,
} from '@/shared/utils/currency.utils'
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined'
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined'
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined'
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

export const EntradasPage: React.FC = () => {
  const [, setTick] = useState(0)
  const refresh = () => setTick((t) => t + 1)

  const state = financialStorage.getState()

  // O resumo anual acompanha o ano do mês selecionado.
  const anoResumo = financialStorage.getMesSelecionado()?.ano ?? new Date().getFullYear()
  const salariosDoAno = state.salarios.filter((salario) => {
    const periodo = /^(\d{1,2})\/(\d{4})$/.exec(String(salario.mesAno ?? '').trim())
    return (periodo ? Number(periodo[2]) : salario.ano) === anoResumo
  })
  const salariosComValor = salariosDoAno.filter((salario) => salario.valor > 0)
  const totalRecebidoAno = salariosDoAno.reduce((acc, salario) => acc + (salario.valor || 0), 0)
  const mesesComSalario = new Set(
    salariosComValor.map((salario) => {
      const periodo = /^(\d{1,2})\/(\d{4})$/.exec(String(salario.mesAno ?? '').trim())
      const mes = periodo ? Number(periodo[1]) : salario.mes
      const ano = periodo ? Number(periodo[2]) : salario.ano
      return `${ano}-${mes}`
    }),
  )
  const mediaMensal = mesesComSalario.size > 0 ? totalRecebidoAno / mesesComSalario.size : 0
  const mediaAnual = totalRecebidoAno / 12 // Regra da planilha: SUM / 12
  const totalReservas = financialStorage.getTotalReservaBancos()

  // Diálogo Salário
  const [openSalario, setOpenSalario] = useState(false)
  const [mesAnoSalario, setMesAnoSalario] = useState('')
  const [valorSalario, setValorSalario] = useState('')
  const [obsSalario, setObsSalario] = useState('')

  // Diálogo Editar Salário
  const [salarioEditando, setSalarioEditando] = useState<SalarioEntrada | null>(null)
  const [editMesAnoSalario, setEditMesAnoSalario] = useState('')
  const [editValorSalario, setEditValorSalario] = useState('')
  const [editObsSalario, setEditObsSalario] = useState('')

  // Diálogo Editar Banco
  const [bancoEditando, setBancoEditando] = useState<ContaBancaria | null>(null)
  const [saldoBancoEdit, setSaldoBancoEdit] = useState('')

  // Diálogo Novo Banco
  const [openNovoBanco, setOpenNovoBanco] = useState(false)
  const [nomeNovoBanco, setNomeNovoBanco] = useState('')
  const [saldoNovoBanco, setSaldoNovoBanco] = useState('')

  const handleSalvarSalario = () => {
    const periodo = validarMesAno(mesAnoSalario)
    const v = converterValorMonetario(valorSalario)
    if (!periodo || !Number.isFinite(v) || v <= 0) return

    financialStorage.adicionarSalario({
      mesAno: `${String(periodo.mes).padStart(2, '0')}/${periodo.ano}`,
      mes: periodo.mes,
      ano: periodo.ano,
      valor: v,
      observacao: obsSalario.trim() || undefined,
    })
    setMesAnoSalario('')
    setValorSalario('')
    setObsSalario('')
    setOpenSalario(false)
    refresh()
  }

  const handleAbrirEditarSalario = (s: SalarioEntrada) => {
    setSalarioEditando(s)
    setEditMesAnoSalario(mascararMesAno(s.mesAno))
    setEditValorSalario(formatarValorMonetarioInput(s.valor))
    setEditObsSalario(s.observacao || '')
  }

  const handleSalvarEdicaoSalario = () => {
    if (!salarioEditando) return
    const periodo = validarMesAno(editMesAnoSalario)
    const v = converterValorMonetario(editValorSalario)
    if (!salarioEditando || !periodo || !Number.isFinite(v) || v <= 0) return

    financialStorage.atualizarSalario(salarioEditando.id, {
      mesAno: `${String(periodo.mes).padStart(2, '0')}/${periodo.ano}`,
      mes: periodo.mes,
      ano: periodo.ano,
      valor: v,
      observacao: editObsSalario.trim() || undefined,
    })
    setSalarioEditando(null)
    refresh()
  }

  const handleSalvarEdicaoBanco = () => {
    if (!bancoEditando) return
    const v = converterValorMonetario(saldoBancoEdit)
    if (!Number.isFinite(v)) return

    financialStorage.atualizarSaldoBanco(bancoEditando.id, v)
    setBancoEditando(null)
    refresh()
  }

  const handleSalvarNovoBanco = () => {
    const v = converterValorMonetario(saldoNovoBanco)
    if (!nomeNovoBanco.trim() || !Number.isFinite(v)) return

    financialStorage.adicionarBanco(nomeNovoBanco.trim(), v)
    setNomeNovoBanco('')
    setSaldoNovoBanco('')
    setOpenNovoBanco(false)
    refresh()
  }

  const periodoSalarioValido = validarMesAno(mesAnoSalario) !== null
  const valorSalarioNumerico = converterValorMonetario(valorSalario)
  const salarioNovoValido =
    periodoSalarioValido && Number.isFinite(valorSalarioNumerico) && valorSalarioNumerico > 0
  const periodoSalarioEditadoValido = validarMesAno(editMesAnoSalario) !== null
  const valorSalarioEditadoNumerico = converterValorMonetario(editValorSalario)
  const salarioEditadoValido =
    periodoSalarioEditadoValido &&
    Number.isFinite(valorSalarioEditadoNumerico) &&
    valorSalarioEditadoNumerico > 0
  const saldoBancoEditNumerico = converterValorMonetario(saldoBancoEdit)
  const saldoBancoEditValido = Number.isFinite(saldoBancoEditNumerico)
  const saldoNovoBancoNumerico = converterValorMonetario(saldoNovoBanco)
  const bancoNovoValido = Boolean(nomeNovoBanco.trim()) && Number.isFinite(saldoNovoBancoNumerico)

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 800, mx: 'auto' }}>
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 2.5 }}>
        Entradas & Saldos Bancários
      </Typography>

      {/* Cards Indicadores Salariais */}
      <Card
        sx={{
          borderRadius: 3,
          boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
          background: 'linear-gradient(135deg, #418622 0%, #1F6011 100%)',
          color: '#fff',
          mb: 3,
        }}
      >
        <CardContent sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <TrendingUpOutlinedIcon />
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              RESUMO SALARIAL {anoResumo}
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-around',
              textAlign: 'center',
              py: 1,
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                Total Recebido em {anoResumo}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                {formatarMoeda(totalRecebidoAno)}
              </Typography>
            </Box>

            <Divider
              orientation="vertical"
              flexItem
              sx={{ borderColor: 'rgba(255,255,255,0.2)' }}
            />

            <Box>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                Média Salarial Mensal
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                {formatarMoeda(mediaMensal)}
              </Typography>
            </Box>

            <Divider
              orientation="vertical"
              flexItem
              sx={{ borderColor: 'rgba(255,255,255,0.2)' }}
            />

            <Box>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                Média Anual (/12)
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                {formatarMoeda(mediaAnual)}
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Seção 1: Saldos nos Bancos */}
      <Paper sx={{ borderRadius: 3, mb: 3, overflow: 'hidden' }}>
        <Box
          sx={{
            p: 2,
            bgcolor: 'grey.50',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AccountBalanceOutlinedIcon color="primary" />
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Saldos em Conta & Reserva ({formatarMoeda(totalReservas)})
            </Typography>
          </Box>

          <Button
            size="small"
            variant="outlined"
            startIcon={<AddCircleOutlinedIcon />}
            onClick={() => setOpenNovoBanco(true)}
          >
            Novo Banco
          </Button>
        </Box>
        <Divider />
        <List disablePadding>
          {state.contasBancarias.map((banco, index) => (
            <React.Fragment key={banco.id}>
              {index > 0 && <Divider />}
              <ListItem sx={{ py: 1.5, px: 2 }}>
                <ListItemText
                  primary={
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                      {banco.nome}
                    </Typography>
                  }
                  secondary={
                    <Typography variant="caption" color="text.secondary">
                      Conta / Reserva
                    </Typography>
                  }
                />

                <ListItemSecondaryAction>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main' }}>
                      {formatarMoeda(banco.saldo)}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={() => {
                        setBancoEditando(banco)
                        setSaldoBancoEdit(formatarValorMonetarioInput(banco.saldo))
                      }}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </ListItemSecondaryAction>
              </ListItem>
            </React.Fragment>
          ))}
        </List>
      </Paper>

      {/* Seção 2: Histórico de Salários */}
      <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <Box
          sx={{
            p: 2,
            bgcolor: 'grey.50',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PaidOutlinedIcon color="success" />
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Salários Recebidos ({state.salarios.length})
            </Typography>
          </Box>

          <Button
            size="small"
            variant="contained"
            startIcon={<AddCircleOutlinedIcon />}
            onClick={() => setOpenSalario(true)}
          >
            Registrar Salário
          </Button>
        </Box>
        <Divider />
        <List disablePadding>
          {state.salarios.map((salario, index) => (
            <React.Fragment key={salario.id}>
              {index > 0 && <Divider />}
              <ListItem sx={{ py: 1.5, px: 2 }}>
                <ListItemText
                  primary={
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                      {salario.mesAno}
                    </Typography>
                  }
                  secondary={salario.observacao || 'Recebido'}
                />

                <ListItemSecondaryAction>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'success.main' }}>
                      {formatarMoeda(salario.valor)}
                    </Typography>

                    <IconButton
                      size="small"
                      title="Editar salário"
                      onClick={() => handleAbrirEditarSalario(salario)}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>

                    <IconButton
                      edge="end"
                      size="small"
                      title="Remover salário"
                      onClick={() => {
                        financialStorage.removerSalario(salario.id)
                        refresh()
                      }}
                    >
                      <DeleteOutlineOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </ListItemSecondaryAction>
              </ListItem>
            </React.Fragment>
          ))}
        </List>
      </Paper>

      {/* Diálogo Registrar Salário */}
      <Dialog open={openSalario} onClose={() => setOpenSalario(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Registrar Salário Recebido</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Mês/Ano"
              placeholder="Ex: 01/2027"
              value={mesAnoSalario}
              onChange={(e) => setMesAnoSalario(mascararMesAno(e.target.value))}
              required
              error={Boolean(mesAnoSalario) && !validarMesAno(mesAnoSalario)}
              helperText="Digite no formato MM/AAAA, por exemplo 01/2027."
              slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 7 } }}
              fullWidth
              autoFocus
            />
            <TextField
              label="Valor Líquido (R$)"
              placeholder="Ex: 5200,00"
              value={valorSalario}
              onChange={(e) => setValorSalario(mascararValorMonetario(e.target.value))}
              required
              error={!Number.isFinite(valorSalarioNumerico) || valorSalarioNumerico <= 0}
              helperText="Informe um valor maior que R$ 0,00."
              slotProps={{ htmlInput: { inputMode: 'decimal' } }}
              fullWidth
            />
            <TextField
              label="Observações / Composição"
              placeholder="Ex: Salário base + horas extras"
              value={obsSalario}
              onChange={(e) => setObsSalario(e.target.value)}
              slotProps={{ htmlInput: { maxLength: 250 } }}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenSalario(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSalvarSalario} disabled={!salarioNovoValido}>
            Salvar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo Atualizar Saldo do Banco */}
      <Dialog
        open={Boolean(bancoEditando)}
        onClose={() => setBancoEditando(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Atualizar Saldo: {bancoEditando?.nome}</DialogTitle>
        <DialogContent>
          <TextField
            label="Novo Saldo em Conta (R$)"
            value={saldoBancoEdit}
            onChange={(e) => setSaldoBancoEdit(mascararValorMonetario(e.target.value))}
            required
            error={!saldoBancoEditValido}
            helperText="Informe o saldo, inclusive negativo se houver limite usado."
            slotProps={{ htmlInput: { inputMode: 'decimal' } }}
            fullWidth
            sx={{ mt: 1 }}
            autoFocus
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setBancoEditando(null)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleSalvarEdicaoBanco}
            disabled={!saldoBancoEditValido}
          >
            Atualizar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo Novo Banco */}
      <Dialog open={openNovoBanco} onClose={() => setOpenNovoBanco(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Cadastrar Banco / Conta</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Nome da Instituição"
              placeholder="Ex: NUBANK, INTER, ITAÚ"
              value={nomeNovoBanco}
              onChange={(e) => setNomeNovoBanco(e.target.value)}
              required
              error={!nomeNovoBanco.trim()}
              slotProps={{ htmlInput: { maxLength: 60 } }}
              fullWidth
              autoFocus
            />
            <TextField
              label="Saldo Atual (R$)"
              placeholder="Ex: 500,00"
              value={saldoNovoBanco}
              onChange={(e) => setSaldoNovoBanco(mascararValorMonetario(e.target.value))}
              required
              error={!Number.isFinite(saldoNovoBancoNumerico)}
              helperText="Informe o saldo atual da conta."
              slotProps={{ htmlInput: { inputMode: 'decimal' } }}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenNovoBanco(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSalvarNovoBanco} disabled={!bancoNovoValido}>
            Cadastrar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo Editar Salário */}
      <Dialog
        open={Boolean(salarioEditando)}
        onClose={() => setSalarioEditando(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Editar Salário ({salarioEditando?.mesAno})</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Mês/Ano"
              value={editMesAnoSalario}
              onChange={(e) => setEditMesAnoSalario(mascararMesAno(e.target.value))}
              required
              error={Boolean(editMesAnoSalario) && !validarMesAno(editMesAnoSalario)}
              helperText="Digite no formato MM/AAAA, por exemplo 01/2027."
              slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 7 } }}
              fullWidth
            />
            <TextField
              label="Valor Líquido (R$)"
              value={editValorSalario}
              onChange={(e) => setEditValorSalario(mascararValorMonetario(e.target.value))}
              required
              error={
                !Number.isFinite(valorSalarioEditadoNumerico) || valorSalarioEditadoNumerico <= 0
              }
              helperText="Informe um valor maior que R$ 0,00."
              slotProps={{ htmlInput: { inputMode: 'decimal' } }}
              fullWidth
              autoFocus
            />
            <TextField
              label="Observações / Composição"
              value={editObsSalario}
              onChange={(e) => setEditObsSalario(e.target.value)}
              slotProps={{ htmlInput: { maxLength: 250 } }}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setSalarioEditando(null)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleSalvarEdicaoSalario}
            disabled={!salarioEditadoValido}
          >
            Salvar Alterações
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default EntradasPage
