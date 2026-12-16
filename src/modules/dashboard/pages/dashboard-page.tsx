import React, { useState } from 'react'
import { useNavigate } from 'react-router'

import ProjectionTable from '@/modules/metas/components/projection-table'
import EmptyMonthState from '@/shared/components/empty-month-state'
import { AppRoutePath } from '@/shared/enums/routes.enum'
import { FinancialState, MesFinanceiro } from '@/shared/models/financial.model'
import { financialStorage } from '@/shared/services/financial-storage.service'
import {
  converterValorMonetario,
  formatarMoeda,
  mascararValorMonetario,
} from '@/shared/utils/currency.utils'
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined'
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined'
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined'
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined'
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined'
import TrendingDownOutlinedIcon from '@mui/icons-material/TrendingDownOutlined'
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
  FormControl,
  FormControlLabel,
  InputLabel,
  LinearProgress,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

export const DashboardPage: React.FC = () => {
  const [, setTick] = useState(0)
  const state = financialStorage.getState()
  const mesAtual = financialStorage.getMesSelecionado()

  if (!mesAtual) {
    return (
      <>
        <EmptyMonthState
          title="Prepare seu primeiro mês"
          description="Você pode cadastrar suas contas bancárias e definir suas metas antes de abrir um mês. Depois, crie o mês para começar a lançar despesas e compras do cartão."
          allowSetupFirst
          onMonthCreated={() => setTick((tick) => tick + 1)}
        />
        <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 800, mx: 'auto' }}>
          <ProjectionTable />
        </Box>
      </>
    )
  }

  return (
    <DashboardContent
      state={state}
      mesAtual={mesAtual}
      onMonthChange={() => setTick((tick) => tick + 1)}
    />
  )
}

const DashboardContent: React.FC<{
  state: FinancialState
  mesAtual: MesFinanceiro
  onMonthChange: () => void
}> = ({ state, mesAtual, onMonthChange }) => {
  const navigate = useNavigate()
  const [, setTick] = useState(0)
  const refresh = () => setTick((t) => t + 1)

  const resumo = financialStorage.calcularResumo(mesAtual)
  const saldoBancos = financialStorage.getTotalReservaBancos()
  const faltaMetaPoupanca = resumo.metaPoupanca - saldoBancos

  // Diálogo para adicionar gasto do dia a dia
  const [openGastoDiaDia, setOpenGastoDiaDia] = useState(false)
  const [modoDiaDia, setModoDiaDia] = useState<'total' | 'item'>('total')
  const [descricaoGasto, setDescricaoGasto] = useState('')
  const [valorGasto, setValorGasto] = useState('')

  // Diálogo para adicionar conta
  const [openConta, setOpenConta] = useState(false)
  const [descricaoConta, setDescricaoConta] = useState('')
  const [valorConta, setValorConta] = useState('')
  const [categoriaConta, setCategoriaConta] = useState('moradia')

  // Diálogo novo mês
  const [openNovoMes, setOpenNovoMes] = useState(false)
  const [novoMesNumero, setNovoMesNumero] = useState(new Date().getMonth() + 1)
  const [novoMesAno, setNovoMesAno] = useState(new Date().getFullYear())

  const handleSalvarGastoDiaDia = () => {
    const v = converterValorMonetario(valorGasto)
    if (!Number.isFinite(v) || v < 0) return

    if (modoDiaDia === 'total') {
      financialStorage.definirValorDiaADia(mesAtual.id, v)
    } else {
      if (!descricaoGasto.trim() || v <= 0) return
      financialStorage.adicionarGastoDiaADia(mesAtual.id, {
        descricao: descricaoGasto.trim(),
        valor: v,
        data: new Date().toISOString().split('T')[0],
      })
    }

    setDescricaoGasto('')
    setValorGasto('')
    setOpenGastoDiaDia(false)
    refresh()
  }

  const handleSalvarConta = () => {
    const v = converterValorMonetario(valorConta)
    if (!descricaoConta.trim() || !Number.isFinite(v) || v <= 0) return

    financialStorage.adicionarConta(mesAtual.id, {
      descricao: descricaoConta.trim(),
      valor: v,
      paga: false,
      categoria: categoriaConta,
      origem: 'manual',
    })
    setDescricaoConta('')
    setValorConta('')
    setOpenConta(false)
    refresh()
  }

  const handleCriarNovoMes = () => {
    financialStorage.criarNovoMes(novoMesAno, novoMesNumero)
    setOpenNovoMes(false)
    onMonthChange()
    void financialStorage
      .recarregarDadosRemotos()
      .then(onMonthChange)
      .catch((error: unknown) => console.error('Falha ao recarregar o mês criado', error))
  }

  const progressoPoupanca =
    resumo.metaPoupanca > 0
      ? Math.min(Math.max((saldoBancos / resumo.metaPoupanca) * 100, 0), 100)
      : 0

  const progressoDiaADia =
    resumo.metaDiaADia > 0
      ? Math.min(Math.max((resumo.gastoDiaADiaAtual / resumo.metaDiaADia) * 100, 0), 100)
      : 0

  const valorGastoNumerico = converterValorMonetario(valorGasto)
  const gastoDiaDiaValido =
    Number.isFinite(valorGastoNumerico) &&
    (modoDiaDia === 'total'
      ? valorGastoNumerico >= 0
      : valorGastoNumerico > 0 && Boolean(descricaoGasto.trim()))
  const valorContaNumerico = converterValorMonetario(valorConta)
  const contaValida =
    Boolean(descricaoConta.trim()) && Number.isFinite(valorContaNumerico) && valorContaNumerico > 0
  const anoNovoMesValido = Number.isInteger(novoMesAno) && novoMesAno >= 1900 && novoMesAno <= 2100

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 800, mx: 'auto' }}>
      {/* Seletor de Mês e Cabeçalho */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          mb: 3,
        }}
      >
        <FormControl size="small" sx={{ minWidth: 170 }}>
          <InputLabel id="select-mes-label">Mês Referência</InputLabel>
          <Select
            labelId="select-mes-label"
            value={mesAtual.id}
            label="Mês Referência"
            onChange={(e) => {
              financialStorage.setMesSelecionado(e.target.value)
              onMonthChange()
            }}
          >
            {state.meses.map((m) => (
              <MenuItem key={m.id} value={m.id}>
                {m.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Button
          variant="outlined"
          size="small"
          startIcon={<AddCircleOutlinedIcon />}
          onClick={() => setOpenNovoMes(true)}
        >
          Novo Mês
        </Button>
      </Box>

      {/* Grid de Cards Principais */}
      <Stack spacing={2.5}>
        {/* Card Poupança & Projeção */}
        <Card
          sx={{
            borderRadius: 3,
            boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
            background: 'linear-gradient(135deg, #1D405A 0%, #15324D 100%)',
            color: '#fff',
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <FlagOutlinedIcon sx={{ color: '#E5B22D' }} />
              <Typography variant="subtitle2" sx={{ opacity: 0.9, fontWeight: 600 }}>
                META DE POUPANÇA
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', sm: 'center' },
                gap: 2,
              }}
            >
              <Box>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                  Saldo atual nos bancos:
                </Typography>
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 700,
                    color: saldoBancos >= 0 ? '#57AB27' : '#DB412C',
                  }}
                >
                  {formatarMoeda(saldoBancos)}
                </Typography>
              </Box>

              <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                  Meta: {formatarMoeda(resumo.metaPoupanca)}
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600, color: '#FCE000' }}>
                  Falta:{' '}
                  {faltaMetaPoupanca > 0 ? formatarMoeda(faltaMetaPoupanca) : 'Meta Atingida! 🎉'}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ mt: 2 }}>
              <LinearProgress
                variant="determinate"
                value={progressoPoupanca}
                sx={{
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: '#57AB27',
                    borderRadius: 4,
                  },
                }}
              />
              <Typography variant="caption" sx={{ opacity: 0.7, mt: 0.5, display: 'block' }}>
                Progresso: {progressoPoupanca.toFixed(1)}%
              </Typography>
            </Box>
          </CardContent>
        </Card>

        {/* Card Gastos do Dia a Dia */}
        <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
          <CardContent sx={{ p: 2 }}>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'nowrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                columnGap: { xs: 2, sm: 3 },
                mb: 1,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
                <ShoppingBagOutlinedIcon color="warning" sx={{ flexShrink: 0 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  Gastos do Dia a Dia ({mesAtual.label})
                </Typography>
              </Box>
              <Button
                size="small"
                variant="outlined"
                startIcon={<AddCircleOutlinedIcon />}
                onClick={() => setOpenGastoDiaDia(true)}
                sx={{ flexShrink: 0 }}
              >
                Lançar
              </Button>
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', sm: 'center' },
                gap: 1,
                my: 1,
              }}
            >
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Já Gastei:
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {formatarMoeda(resumo.gastoDiaADiaAtual)}
                </Typography>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">
                  Planejado:
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                  {formatarMoeda(resumo.metaDiaADia)}
                </Typography>
              </Box>

              <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                <Typography variant="caption" color="text.secondary">
                  Saldo Restante:
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    color: resumo.saldoDiaADiaRestante >= 0 ? 'success.main' : 'error.main',
                  }}
                >
                  {formatarMoeda(resumo.saldoDiaADiaRestante)}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ mt: 1.5 }}>
              <LinearProgress
                variant="determinate"
                value={progressoDiaADia}
                color={resumo.saldoDiaADiaRestante < 0 ? 'error' : 'warning'}
                sx={{ height: 6, borderRadius: 3 }}
              />
            </Box>

            {resumo.saldoDiaADiaRestante < 0 && (
              <Alert severity="warning" sx={{ mt: 1.5, py: 0.2 }}>
                Você ultrapassou a meta de gastos do dia a dia em{' '}
                <strong>{formatarMoeda(Math.abs(resumo.saldoDiaADiaRestante))}</strong>!
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Card Resumo de Despesas do Mês */}
        <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
          <CardContent sx={{ p: 2 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 1.5,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ReceiptLongOutlinedIcon color="primary" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  Contas do Mês
                </Typography>
              </Box>
              <Button size="small" onClick={() => navigate(AppRoutePath.DESPESAS)}>
                Gerenciar Contas
              </Button>
            </Box>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-around',
                textAlign: 'center',
                py: 1,
              }}
            >
              <Box>
                <Box
                  sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}
                >
                  <TrendingDownOutlinedIcon color="error" fontSize="small" />
                  <Typography variant="caption" color="text.secondary">
                    A Pagar
                  </Typography>
                </Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'error.main' }}>
                  {formatarMoeda(resumo.totalAPagar)}
                </Typography>
              </Box>

              <Divider orientation="vertical" flexItem />

              <Box>
                <Box
                  sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}
                >
                  <TrendingUpOutlinedIcon color="success" fontSize="small" />
                  <Typography variant="caption" color="text.secondary">
                    Já Pagas
                  </Typography>
                </Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'success.main' }}>
                  {formatarMoeda(resumo.totalPago)}
                </Typography>
              </Box>

              <Divider orientation="vertical" flexItem />

              <Box>
                <Typography variant="caption" color="text.secondary">
                  Total Geral
                </Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {formatarMoeda(resumo.totalPagasAPagar)}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, mt: 2 }}>
              <Button
                fullWidth
                variant="contained"
                size="small"
                startIcon={<AddCircleOutlinedIcon />}
                onClick={() => setOpenConta(true)}
              >
                Nova Conta
              </Button>

              <Button
                fullWidth
                variant="outlined"
                size="small"
                startIcon={<CreditCardOutlinedIcon />}
                onClick={() => navigate(AppRoutePath.CARTAO)}
              >
                Cartão ({formatarMoeda(resumo.totalCartao)})
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Stack>

      {/* Diálogo Adicionar Gasto do Dia a Dia */}
      <Dialog
        open={openGastoDiaDia}
        onClose={() => setOpenGastoDiaDia(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Lançar Gastos do Dia a Dia</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <FormControl>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>
                Tipo de Lançamento
              </Typography>
              <RadioGroup
                row
                value={modoDiaDia}
                onChange={(e) => setModoDiaDia(e.target.value as 'total' | 'item')}
              >
                <FormControlLabel value="total" control={<Radio />} label="Valor Total do Mês" />
                <FormControlLabel value="item" control={<Radio />} label="Lançamento Picado" />
              </RadioGroup>
            </FormControl>

            {modoDiaDia === 'item' && (
              <TextField
                label="Descrição do gasto"
                placeholder="Ex: Padaria, Farmácia, Lanche"
                value={descricaoGasto}
                onChange={(e) => setDescricaoGasto(e.target.value)}
                required={modoDiaDia === 'item'}
                slotProps={{ htmlInput: { maxLength: 100 } }}
                fullWidth
                autoFocus
              />
            )}

            <TextField
              label={modoDiaDia === 'total' ? 'Valor Total do Mês (R$)' : 'Valor do Gasto (R$)'}
              placeholder={modoDiaDia === 'total' ? 'Ex: 1500,00 ou 2000' : 'Ex: 45,90'}
              value={valorGasto}
              onChange={(e) => setValorGasto(mascararValorMonetario(e.target.value))}
              required
              error={!gastoDiaDiaValido}
              helperText={
                modoDiaDia === 'item'
                  ? 'Informe um valor maior que R$ 0,00.'
                  : 'Informe um valor não negativo.'
              }
              slotProps={{ htmlInput: { inputMode: 'decimal' } }}
              fullWidth
              autoFocus={modoDiaDia === 'total'}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenGastoDiaDia(false)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleSalvarGastoDiaDia}
            disabled={!gastoDiaDiaValido}
          >
            Salvar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo Nova Conta a Pagar */}
      <Dialog open={openConta} onClose={() => setOpenConta(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Cadastrar Conta do Mês</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Descrição"
              placeholder="Ex: Água, Luz, Condomínio, Aluguel"
              value={descricaoConta}
              onChange={(e) => setDescricaoConta(e.target.value)}
              required
              slotProps={{ htmlInput: { maxLength: 100 } }}
              fullWidth
              autoFocus
            />
            <TextField
              label="Valor (R$)"
              placeholder="Ex: 150,00"
              value={valorConta}
              onChange={(e) => setValorConta(mascararValorMonetario(e.target.value))}
              required
              error={!Number.isFinite(valorContaNumerico) || valorContaNumerico <= 0}
              helperText="Informe um valor maior que R$ 0,00."
              slotProps={{ htmlInput: { inputMode: 'decimal' } }}
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel id="categoria-select-label">Categoria</InputLabel>
              <Select
                labelId="categoria-select-label"
                value={categoriaConta}
                label="Categoria"
                onChange={(e) => setCategoriaConta(e.target.value)}
              >
                <MenuItem value="moradia">Moradia (Condomínio, Aluguel)</MenuItem>
                <MenuItem value="servicos">Serviços (Água, Luz, Internet)</MenuItem>
                <MenuItem value="transporte">Transporte (Carro, Moto)</MenuItem>
                <MenuItem value="outros">Outros</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenConta(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSalvarConta} disabled={!contaValida}>
            Cadastrar Conta
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo Criar Novo Mês */}
      <Dialog open={openNovoMes} onClose={() => setOpenNovoMes(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Criar Novo Mês</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel id="novo-mes-select-label">Mês</InputLabel>
              <Select
                labelId="novo-mes-select-label"
                value={novoMesNumero}
                label="Mês"
                onChange={(e) => setNovoMesNumero(Number(e.target.value))}
              >
                <MenuItem value={1}>Janeiro</MenuItem>
                <MenuItem value={2}>Fevereiro</MenuItem>
                <MenuItem value={3}>Março</MenuItem>
                <MenuItem value={4}>Abril</MenuItem>
                <MenuItem value={5}>Maio</MenuItem>
                <MenuItem value={6}>Junho</MenuItem>
                <MenuItem value={7}>Julho</MenuItem>
                <MenuItem value={8}>Agosto</MenuItem>
                <MenuItem value={9}>Setembro</MenuItem>
                <MenuItem value={10}>Outubro</MenuItem>
                <MenuItem value={11}>Novembro</MenuItem>
                <MenuItem value={12}>Dezembro</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Ano"
              type="number"
              value={novoMesAno}
              onChange={(e) => setNovoMesAno(Number(e.target.value))}
              required
              error={!Number.isInteger(novoMesAno) || novoMesAno < 1900 || novoMesAno > 2100}
              helperText="Informe um ano entre 1900 e 2100."
              slotProps={{ htmlInput: { min: 1900, max: 2100, step: 1 } }}
              fullWidth
            />
            <Typography variant="caption" color="text.secondary">
              💡 As contas fixas e as parcelas ativas do cartão serão importadas e progredidas
              automaticamente do mês anterior!
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenNovoMes(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleCriarNovoMes} disabled={!anoNovoMesValido}>
            Criar Mês
          </Button>
        </DialogActions>
      </Dialog>
      <ProjectionTable />
    </Box>
  )
}

export default DashboardPage
