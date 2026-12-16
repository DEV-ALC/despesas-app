import React, { useState } from 'react'
import { useNavigate } from 'react-router'

import EmptyMonthState from '@/shared/components/empty-month-state'
import { AppRoutePath } from '@/shared/enums/routes.enum'
import { DespesaMes, FinancialState, MesFinanceiro } from '@/shared/models/financial.model'
import { financialStorage } from '@/shared/services/financial-storage.service'
import {
  converterValorMonetario,
  formatarMoeda,
  formatarValorMonetarioInput,
  mascararValorMonetario,
} from '@/shared/utils/currency.utils'
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined'
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import EventRepeatOutlinedIcon from '@mui/icons-material/EventRepeatOutlined'
import RadioButtonUncheckedOutlinedIcon from '@mui/icons-material/RadioButtonUncheckedOutlined'
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined'
import UndoOutlinedIcon from '@mui/icons-material/UndoOutlined'
import {
  Badge,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'

export const DespesasPage: React.FC = () => {
  const navigate = useNavigate()
  const [, setTick] = useState(0)
  const state = financialStorage.getState()
  const mesAtual = financialStorage.getMesSelecionado()

  const botoesPrincipais = (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1.5}
      sx={{ p: { xs: 2, sm: 3 }, pb: 0, maxWidth: 800, mx: 'auto' }}
    >
      <Button
        variant="outlined"
        startIcon={<EventRepeatOutlinedIcon />}
        onClick={() => void navigate(AppRoutePath.DESPESAS_FIXAS)}
      >
        Despesas fixas
      </Button>
    </Stack>
  )

  if (!mesAtual) {
    return (
      <>
        {botoesPrincipais}
        <EmptyMonthState
          title="Nenhum mês aberto"
          description="Crie um mês para acompanhar as despesas fixas cadastradas e os gastos do dia a dia."
        />
      </>
    )
  }

  return (
    <>
      <DespesasContent
        state={state}
        mesAtual={mesAtual}
        onMonthChange={() => setTick((tick) => tick + 1)}
        onOpenDespesasFixas={() => void navigate(AppRoutePath.DESPESAS_FIXAS)}
      />
    </>
  )
}

const DespesasContent: React.FC<{
  state: FinancialState
  mesAtual: MesFinanceiro
  onMonthChange: () => void
  onOpenDespesasFixas: () => void
}> = ({ state, mesAtual, onMonthChange, onOpenDespesasFixas }) => {
  const [, setTick] = useState(0)
  const refresh = () => setTick((t) => t + 1)

  const resumo = financialStorage.calcularResumo(mesAtual)

  const [tabIndex, setTabIndex] = useState(0)

  // Diálogo Nova Conta
  const [openConta, setOpenConta] = useState(false)
  const [descricaoConta, setDescricaoConta] = useState('')
  const [valorConta, setValorConta] = useState('')
  const [categoriaConta, setCategoriaConta] = useState('moradia')

  // Diálogo Editar Conta
  const [contaEditando, setContaEditando] = useState<DespesaMes | null>(null)
  const [editDescricaoConta, setEditDescricaoConta] = useState('')
  const [editValorConta, setEditValorConta] = useState('')
  const [editCategoriaConta, setEditCategoriaConta] = useState('')

  // Diálogo Lançar Valor Total do Dia a Dia
  const [openValorTotalDiaDia, setOpenValorTotalDiaDia] = useState(false)
  const [valorTotalDiaDia, setValorTotalDiaDia] = useState('')

  // Diálogo Novo Gasto Dia a Dia (lançamento picado)
  const [openGastoDiaDia, setOpenGastoDiaDia] = useState(false)
  const [descricaoGasto, setDescricaoGasto] = useState('')
  const [valorGasto, setValorGasto] = useState('')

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

  const handleAbrirEditarConta = (conta: DespesaMes) => {
    setContaEditando(conta)
    setEditDescricaoConta(conta.descricao)
    setEditValorConta(formatarValorMonetarioInput(conta.valor))
    setEditCategoriaConta(conta.categoria || 'moradia')
  }

  const handleSalvarEdicaoConta = () => {
    if (!contaEditando) return
    const v = converterValorMonetario(editValorConta)
    if (!editDescricaoConta.trim() || !Number.isFinite(v) || v < 0) return

    financialStorage.atualizarConta(mesAtual.id, contaEditando.id, {
      descricao: editDescricaoConta,
      valor: v,
      categoria: editCategoriaConta,
    })
    setContaEditando(null)
    refresh()
  }

  const handleSalvarValorTotalDiaDia = () => {
    const v = converterValorMonetario(valorTotalDiaDia)
    if (!Number.isFinite(v) || v < 0) return

    financialStorage.definirValorDiaADia(mesAtual.id, v)
    setOpenValorTotalDiaDia(false)
    setValorTotalDiaDia('')
    refresh()
  }

  const handleSalvarGastoDiaDia = () => {
    const v = converterValorMonetario(valorGasto)
    if (!descricaoGasto.trim() || !Number.isFinite(v) || v <= 0) return

    financialStorage.adicionarGastoDiaADia(mesAtual.id, {
      descricao: descricaoGasto.trim(),
      valor: v,
      data: new Date().toISOString().split('T')[0],
    })
    setDescricaoGasto('')
    setValorGasto('')
    setOpenGastoDiaDia(false)
    refresh()
  }

  const contasAPagar = mesAtual.contas.filter((c) => !c.paga)
  const contasPagas = mesAtual.contas.filter((c) => c.paga)
  const valorContaNumerico = converterValorMonetario(valorConta)
  const contaValida =
    Boolean(descricaoConta.trim()) && Number.isFinite(valorContaNumerico) && valorContaNumerico > 0
  const editValorNumerico = converterValorMonetario(editValorConta)
  const edicaoContaValida =
    Boolean(editDescricaoConta.trim()) &&
    Number.isFinite(editValorNumerico) &&
    editValorNumerico >= 0
  const totalDiaDiaNumerico = converterValorMonetario(valorTotalDiaDia)
  const totalDiaDiaValido = Number.isFinite(totalDiaDiaNumerico) && totalDiaDiaNumerico >= 0
  const valorGastoNumerico = converterValorMonetario(valorGasto)
  const gastoDiaDiaValido =
    Boolean(descricaoGasto.trim()) && Number.isFinite(valorGastoNumerico) && valorGastoNumerico > 0

  return (
    <Box
      sx={{
        px: { xs: 2, sm: 3 },
        pt: { xs: 1, sm: 1.5 },
        pb: { xs: 2, sm: 3 },
        maxWidth: 800,
        mx: 'auto',
      }}
    >
      <Stack direction="row" spacing={1} sx={{ mb: 1.5 }}>
        <Button
          variant="outlined"
          size="small"
          startIcon={<EventRepeatOutlinedIcon />}
          onClick={onOpenDespesasFixas}
          sx={{
            flex: 1,
            minWidth: 0,
            px: { xs: 0.5, sm: 2 },
            fontSize: { xs: '0.7rem', sm: '0.875rem' },
            whiteSpace: 'nowrap',
            '& .MuiButton-startIcon': { mr: { xs: 0.5, sm: 1 } },
          }}
        >
          Despesas fixas
        </Button>
        <Button
          variant="contained"
          size="small"
          startIcon={<AddCircleOutlinedIcon />}
          onClick={() => setOpenConta(true)}
          sx={{
            flex: 1,
            minWidth: 0,
            px: { xs: 0.5, sm: 2 },
            fontSize: { xs: '0.7rem', sm: '0.875rem' },
            whiteSpace: 'nowrap',
            '& .MuiButton-startIcon': { mr: { xs: 0.5, sm: 1 } },
          }}
        >
          Despesa avulsa
        </Button>
      </Stack>

      {/* Seletor de Mês */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-start',
          alignItems: 'center',
          gap: { xs: 0.75, sm: 1.5 },
          mb: 2.5,
          flexWrap: 'nowrap',
        }}
      >
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel id="select-mes-label">Mês Selecionado</InputLabel>
          <Select
            labelId="select-mes-label"
            value={mesAtual.id}
            label="Mês Selecionado"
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
      </Box>

      {/* Barra de Totais */}
      <Card sx={{ borderRadius: 3, mb: 2.5, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
        <CardContent sx={{ p: 2 }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-around',
              textAlign: 'center',
            }}
          >
            <Box>
              <Typography variant="caption" color="text.secondary">
                A Pagar
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'error.main' }}>
                {formatarMoeda(resumo.totalAPagar)}
              </Typography>
            </Box>

            <Divider orientation="vertical" flexItem />

            <Box>
              <Typography variant="caption" color="text.secondary">
                Já Pagas
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'success.main' }}>
                {formatarMoeda(resumo.totalPago)}
              </Typography>
            </Box>

            <Divider orientation="vertical" flexItem />

            <Box>
              <Typography variant="caption" color="text.secondary">
                Total do Mês
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary' }}>
                {formatarMoeda(resumo.totalPagasAPagar)}
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Abas */}
      <Paper sx={{ borderRadius: 3, mb: 2 }}>
        <Tabs
          value={tabIndex}
          onChange={(_e, v) => setTabIndex(v)}
          variant="fullWidth"
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab
            label={
              <Badge badgeContent={contasAPagar.length} color="error" sx={{ px: 1 }}>
                A Pagar
              </Badge>
            }
          />
          <Tab
            label={
              <Badge badgeContent={contasPagas.length} color="success" sx={{ px: 1 }}>
                Pagas
              </Badge>
            }
          />
          <Tab
            label={
              <Badge badgeContent={mesAtual.gastosDiaADia.length} color="primary" sx={{ px: 1 }}>
                Dia a Dia
              </Badge>
            }
          />
        </Tabs>
      </Paper>

      {/* Conteúdo Aba 0: Contas a Pagar */}
      {tabIndex === 0 && (
        <Card sx={{ borderRadius: 3 }}>
          <List disablePadding>
            {contasAPagar.length === 0 ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <CheckCircleOutlineOutlinedIcon
                  sx={{ fontSize: 48, color: 'success.main', mb: 1 }}
                />
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  Todas as contas deste mês foram pagas!
                </Typography>
              </Box>
            ) : (
              contasAPagar.map((conta, index) => (
                <React.Fragment key={conta.id}>
                  {index > 0 && <Divider />}
                  <ListItem sx={{ py: 1.5, px: 2 }}>
                    <IconButton
                      edge="start"
                      color="default"
                      onClick={() => {
                        financialStorage.toggleContaPaga(mesAtual.id, conta.id)
                        refresh()
                      }}
                      sx={{ mr: 1.5 }}
                    >
                      <RadioButtonUncheckedOutlinedIcon />
                    </IconButton>

                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body1" sx={{ fontWeight: 600 }}>
                            {conta.descricao}
                          </Typography>
                          {conta.origem === 'cartao' && (
                            <Chip label="Cartão" size="small" color="warning" variant="outlined" />
                          )}
                          {conta.origem === 'dia_a_dia' && (
                            <Chip label="Dia a Dia" size="small" color="info" variant="outlined" />
                          )}
                        </Box>
                      }
                      secondary={
                        <Typography variant="caption" color="text.secondary">
                          {conta.categoria ? conta.categoria.toUpperCase() : 'DESPESA'}
                        </Typography>
                      }
                    />

                    <ListItemSecondaryAction>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography
                          variant="subtitle1"
                          sx={{ fontWeight: 700, color: 'error.main' }}
                        >
                          {formatarMoeda(conta.valor)}
                        </Typography>

                        <IconButton
                          size="small"
                          title="Editar valor e detalhes"
                          onClick={() => handleAbrirEditarConta(conta)}
                        >
                          <EditOutlinedIcon fontSize="small" />
                        </IconButton>

                        {conta.origem !== 'cartao' && conta.origem !== 'dia_a_dia' && (
                          <IconButton
                            edge="end"
                            size="small"
                            onClick={() => {
                              financialStorage.removerConta(mesAtual.id, conta.id)
                              refresh()
                            }}
                          >
                            <DeleteOutlineOutlinedIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Box>
                    </ListItemSecondaryAction>
                  </ListItem>
                </React.Fragment>
              ))
            )}
          </List>
        </Card>
      )}

      {/* Conteúdo Aba 1: Contas Já Pagas */}
      {tabIndex === 1 && (
        <Card sx={{ borderRadius: 3 }}>
          <List disablePadding>
            {contasPagas.length === 0 ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Nenhuma conta marcada como paga ainda neste mês.
                </Typography>
              </Box>
            ) : (
              contasPagas.map((conta, index) => (
                <React.Fragment key={conta.id}>
                  {index > 0 && <Divider />}
                  <ListItem sx={{ py: 1.5, px: 2 }}>
                    <IconButton
                      edge="start"
                      color="success"
                      onClick={() => {
                        financialStorage.toggleContaPaga(mesAtual.id, conta.id)
                        refresh()
                      }}
                      sx={{ mr: 1.5 }}
                    >
                      <CheckCircleOutlineOutlinedIcon />
                    </IconButton>

                    <ListItemText
                      primary={
                        <Typography
                          variant="body1"
                          sx={{
                            fontWeight: 600,
                            textDecoration: 'line-through',
                            color: 'text.secondary',
                          }}
                        >
                          {conta.descricao}
                        </Typography>
                      }
                      secondary={
                        <Typography variant="caption" color="success.main">
                          ✓ Pago
                        </Typography>
                      }
                    />

                    <ListItemSecondaryAction>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography
                          variant="subtitle1"
                          sx={{ fontWeight: 700, color: 'success.main' }}
                        >
                          {formatarMoeda(conta.valor)}
                        </Typography>

                        <IconButton
                          size="small"
                          title="Editar valor e detalhes"
                          onClick={() => handleAbrirEditarConta(conta)}
                        >
                          <EditOutlinedIcon fontSize="small" />
                        </IconButton>

                        <IconButton
                          size="small"
                          title="Desmarcar pagamento"
                          onClick={() => {
                            financialStorage.toggleContaPaga(mesAtual.id, conta.id)
                            refresh()
                          }}
                        >
                          <UndoOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </ListItemSecondaryAction>
                  </ListItem>
                </React.Fragment>
              ))
            )}
          </List>
        </Card>
      )}

      {/* Conteúdo Aba 2: Gastos Dia a Dia */}
      {tabIndex === 2 && (
        <Card sx={{ borderRadius: 3 }}>
          <CardContent sx={{ pb: 1.5 }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', sm: 'center' },
                gap: 1.5,
                mb: 2,
              }}
            >
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Gastos do Dia a Dia ({mesAtual.label})
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Valor total previsto/gasto para as despesas diárias
                </Typography>
              </Box>

              <Stack direction="row" spacing={1}>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<EditOutlinedIcon />}
                  onClick={() => {
                    const cDia = mesAtual.contas.find(
                      (c) =>
                        c.origem === 'dia_a_dia' || c.descricao.toLowerCase().includes('dia a dia'),
                    )
                    setValorTotalDiaDia(
                      formatarValorMonetarioInput(cDia?.valor || resumo.gastoDiaADiaAtual || 0),
                    )
                    setOpenValorTotalDiaDia(true)
                  }}
                >
                  Lançar Valor Total
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<ShoppingBagOutlinedIcon />}
                  onClick={() => setOpenGastoDiaDia(true)}
                >
                  Picado
                </Button>
              </Stack>
            </Box>

            {/* Card com o Valor Atual do Dia a Dia */}
            <Paper
              sx={{
                p: 2,
                borderRadius: 2.5,
                bgcolor: 'grey.50',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                border: '1px solid',
                borderColor: 'grey.200',
              }}
            >
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  VALOR ATUAL LANÇADO NO MÊS
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.main', mt: 0.5 }}>
                  {formatarMoeda(resumo.gastoDiaADiaAtual)}
                </Typography>
              </Box>
              <Button
                variant="outlined"
                size="small"
                startIcon={<EditOutlinedIcon />}
                onClick={() => {
                  const cDia = mesAtual.contas.find(
                    (c) =>
                      c.origem === 'dia_a_dia' || c.descricao.toLowerCase().includes('dia a dia'),
                  )
                  setValorTotalDiaDia(
                    formatarValorMonetarioInput(cDia?.valor || resumo.gastoDiaADiaAtual || 0),
                  )
                  setOpenValorTotalDiaDia(true)
                }}
              >
                Editar Valor
              </Button>
            </Paper>
          </CardContent>

          {mesAtual.gastosDiaADia.length > 0 && (
            <>
              <Divider />
              <Box sx={{ px: 2, pt: 1.5, pb: 0.5 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  LANÇAMENTOS DETALHADOS ({mesAtual.gastosDiaADia.length})
                </Typography>
              </Box>
              <List disablePadding>
                {mesAtual.gastosDiaADia.map((gasto, index) => (
                  <React.Fragment key={gasto.id}>
                    {index > 0 && <Divider />}
                    <ListItem sx={{ py: 1.5, px: 2 }}>
                      <ListItemText
                        primary={
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {gasto.descricao}
                          </Typography>
                        }
                        secondary={gasto.data}
                      />

                      <ListItemSecondaryAction>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body1" sx={{ fontWeight: 700 }}>
                            {formatarMoeda(gasto.valor)}
                          </Typography>

                          <IconButton
                            edge="end"
                            size="small"
                            onClick={() => {
                              financialStorage.removerGastoDiaADia(mesAtual.id, gasto.id)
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
            </>
          )}
        </Card>
      )}

      {/* Diálogo Editar Conta do Mês */}
      <Dialog
        open={Boolean(contaEditando)}
        onClose={() => setContaEditando(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Editar Despesa do Mês</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Descrição da conta"
              value={editDescricaoConta}
              onChange={(e) => setEditDescricaoConta(e.target.value)}
              required
              slotProps={{ htmlInput: { maxLength: 100 } }}
              fullWidth
              autoFocus
            />
            <TextField
              label="Valor (R$)"
              value={editValorConta}
              onChange={(e) => setEditValorConta(mascararValorMonetario(e.target.value))}
              required
              error={!edicaoContaValida}
              helperText="Informe um valor igual ou maior que R$ 0,00."
              slotProps={{ htmlInput: { inputMode: 'decimal' } }}
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel id="edit-categoria-select-label">Categoria</InputLabel>
              <Select
                labelId="edit-categoria-select-label"
                value={editCategoriaConta}
                label="Categoria"
                onChange={(e) => setEditCategoriaConta(e.target.value)}
              >
                <MenuItem value="moradia">Moradia (Condomínio, Aluguel)</MenuItem>
                <MenuItem value="servicos">Serviços (Luz, Água, Internet)</MenuItem>
                <MenuItem value="transporte">Transporte (Carro, Moto)</MenuItem>
                <MenuItem value="dia_a_dia">Dia a Dia</MenuItem>
                <MenuItem value="cartao">Cartão</MenuItem>
                <MenuItem value="outros">Outros</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setContaEditando(null)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleSalvarEdicaoConta}
            disabled={!edicaoContaValida}
          >
            Salvar Alterações
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo Lançar Valor Total Dia a Dia */}
      <Dialog
        open={openValorTotalDiaDia}
        onClose={() => setOpenValorTotalDiaDia(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Lançar Valor do Dia a Dia</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, mt: 0.5 }}>
            Defina o valor inteiro total para os gastos do dia a dia neste mês ({mesAtual.label}).
          </Typography>
          <TextField
            label="Valor Total (R$)"
            placeholder="Ex: 1500,00 ou 2000"
            value={valorTotalDiaDia}
            onChange={(e) => setValorTotalDiaDia(mascararValorMonetario(e.target.value))}
            required
            error={!totalDiaDiaValido}
            helperText="Informe um valor não negativo."
            slotProps={{ htmlInput: { inputMode: 'decimal' } }}
            fullWidth
            autoFocus
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenValorTotalDiaDia(false)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleSalvarValorTotalDiaDia}
            disabled={!totalDiaDiaValido}
          >
            Salvar Valor
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo de despesa avulsa do mês */}
      <Dialog open={openConta} onClose={() => setOpenConta(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Despesa avulsa deste mês</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Descrição"
              placeholder="Ex: Luz, Água, Aluguel"
              value={descricaoConta}
              onChange={(e) => setDescricaoConta(e.target.value)}
              required
              slotProps={{ htmlInput: { maxLength: 100 } }}
              fullWidth
              autoFocus
            />
            <TextField
              label="Valor (R$)"
              placeholder="Ex: 240,00"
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
                <MenuItem value="servicos">Serviços (Luz, Água, Internet)</MenuItem>
                <MenuItem value="transporte">Transporte (Carro, Moto)</MenuItem>
                <MenuItem value="dia_a_dia">Dia a Dia</MenuItem>
                <MenuItem value="outros">Outros</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenConta(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSalvarConta} disabled={!contaValida}>
            Salvar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo Novo Gasto Dia a Dia */}
      <Dialog
        open={openGastoDiaDia}
        onClose={() => setOpenGastoDiaDia(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Lançamento Picado do Dia a Dia</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Descrição do gasto"
              placeholder="Ex: Almoço, Farmácia, Combustível"
              value={descricaoGasto}
              onChange={(e) => setDescricaoGasto(e.target.value)}
              required
              slotProps={{ htmlInput: { maxLength: 100 } }}
              fullWidth
              autoFocus
            />
            <TextField
              label="Valor (R$)"
              placeholder="Ex: 55,00"
              value={valorGasto}
              onChange={(e) => setValorGasto(mascararValorMonetario(e.target.value))}
              required
              error={!Number.isFinite(valorGastoNumerico) || valorGastoNumerico <= 0}
              helperText="Informe um valor maior que R$ 0,00."
              slotProps={{ htmlInput: { inputMode: 'decimal' } }}
              fullWidth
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
    </Box>
  )
}

export default DespesasPage
