import React, { useState } from 'react'

import { DespesaCartao } from '@/shared/models/financial.model'
import { financialStorage } from '@/shared/services/financial-storage.service'
import { formatarMoeda } from '@/shared/utils/currency.utils'
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined'
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import EventRepeatOutlinedIcon from '@mui/icons-material/EventRepeatOutlined'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined'
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'

export const CartaoPage: React.FC = () => {
  const [, setTick] = useState(0)
  const refresh = () => setTick((t) => t + 1)

  const state = financialStorage.getState()
  const mesAtual = financialStorage.getMesSelecionado()
  const resumo = financialStorage.calcularResumo(mesAtual)

  const [openNovoItem, setOpenNovoItem] = useState(false)
  const [descricao, setDescricao] = useState('')
  const [valor, setValor] = useState('')
  const [tipo, setTipo] = useState<'recorrente' | 'parcelado'>('parcelado')
  const [parcelaAtual, setParcelaAtual] = useState('1')
  const [totalParcelas, setTotalParcelas] = useState('10')
  const [desconsiderar, setDesconsiderar] = useState(false)

  // Diálogo Editar Item do Cartão
  const [itemEditando, setItemEditando] = useState<DespesaCartao | null>(null)
  const [editDescricao, setEditDescricao] = useState('')
  const [editValor, setEditValor] = useState('')
  const [editTipo, setEditTipo] = useState<'recorrente' | 'parcelado'>('parcelado')
  const [editParcelaAtual, setEditParcelaAtual] = useState('1')
  const [editTotalParcelas, setEditTotalParcelas] = useState('10')
  const [editDesconsiderar, setEditDesconsiderar] = useState(false)

  const handleSalvarItem = () => {
    const v = parseFloat(valor.replace(',', '.'))
    if (!descricao.trim() || isNaN(v) || v <= 0) return

    let parcelaTexto = 'Recorrente'
    let pAtual: number | undefined = undefined
    let pTotal: number | undefined = undefined

    if (tipo === 'parcelado') {
      pAtual = parseInt(parcelaAtual, 10) || 1
      pTotal = parseInt(totalParcelas, 10) || 1
      const padAtual = String(pAtual).padStart(2, '0')
      const padTotal = String(pTotal).padStart(2, '0')
      parcelaTexto = `${padAtual}/${padTotal}`
    }

    financialStorage.adicionarItemCartao(mesAtual.id, {
      descricao: descricao.trim(),
      valor: v,
      tipo,
      parcelaAtual: pAtual,
      totalParcelas: pTotal,
      parcelaTexto,
      desconsiderar,
    })

    setDescricao('')
    setValor('')
    setDesconsiderar(false)
    setOpenNovoItem(false)
    refresh()
  }

  const handleAbrirEditarItem = (item: DespesaCartao) => {
    setItemEditando(item)
    setEditDescricao(item.descricao)
    setEditValor(item.valor.toString())
    setEditTipo(item.tipo)
    setEditParcelaAtual((item.parcelaAtual || 1).toString())
    setEditTotalParcelas((item.totalParcelas || 1).toString())
    setEditDesconsiderar(Boolean(item.desconsiderar))
  }

  const handleSalvarEdicaoItem = () => {
    if (!itemEditando) return
    const v = parseFloat(editValor.replace(',', '.'))
    if (!editDescricao.trim() || isNaN(v) || v <= 0) return

    let parcelaTexto = 'Recorrente'
    let pAtual: number | undefined = undefined
    let pTotal: number | undefined = undefined

    if (editTipo === 'parcelado') {
      pAtual = parseInt(editParcelaAtual, 10) || 1
      pTotal = parseInt(editTotalParcelas, 10) || 1
      const padAtual = String(pAtual).padStart(2, '0')
      const padTotal = String(pTotal).padStart(2, '0')
      parcelaTexto = `${padAtual}/${padTotal}`
    }

    financialStorage.atualizarItemCartao(mesAtual.id, itemEditando.id, {
      descricao: editDescricao.trim(),
      valor: v,
      tipo: editTipo,
      parcelaAtual: pAtual,
      totalParcelas: pTotal,
      parcelaTexto,
      desconsiderar: editDesconsiderar,
    })

    setItemEditando(null)
    refresh()
  }

  const recorrentes = mesAtual.itensCartao.filter((it) => it.tipo === 'recorrente')
  const parcelados = mesAtual.itensCartao.filter((it) => it.tipo === 'parcelado')

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 800, mx: 'auto' }}>
      {/* Seletor de Mês */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          mb: 2.5,
        }}
      >
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel id="select-mes-cartao-label">Mês Selecionado</InputLabel>
          <Select
            labelId="select-mes-cartao-label"
            value={mesAtual.id}
            label="Mês Selecionado"
            onChange={(e) => {
              financialStorage.setMesSelecionado(e.target.value)
              refresh()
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
          variant="contained"
          size="small"
          startIcon={<AddCircleOutlinedIcon />}
          onClick={() => setOpenNovoItem(true)}
        >
          Novo Gasto
        </Button>
      </Box>

      {/* Card Fatura do Cartão */}
      <Card
        sx={{
          borderRadius: 3,
          boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
          background: 'linear-gradient(135deg, #E5B22D 0%, #B57802 100%)',
          color: '#fff',
          mb: 3,
        }}
      >
        <CardContent sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <CreditCardOutlinedIcon />
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              FATURA DO CARTÃO DE CRÉDITO ({mesAtual.label})
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, my: 1, flexWrap: 'wrap' }}>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
              {formatarMoeda(resumo.totalCartao)}
            </Typography>
            {resumo.totalCartaoDesconsiderado > 0 && (
              <Chip
                label={`+ ${formatarMoeda(resumo.totalCartaoDesconsiderado)} desconsiderado`}
                size="small"
                sx={{
                  bgcolor: 'rgba(0,0,0,0.25)',
                  color: '#fff',
                  fontWeight: 700,
                  backdropFilter: 'blur(4px)',
                }}
              />
            )}
          </Box>

          <Typography variant="caption" sx={{ opacity: 0.9 }}>
            💡 Este valor reflete automaticamente nas Contas a Pagar do mês como "Cartão". Gastos
            marcados como desconsiderados não entram no cálculo.
          </Typography>
        </CardContent>
      </Card>

      {/* Seção 1: Despesas Recorrentes */}
      <Paper sx={{ borderRadius: 3, mb: 3, overflow: 'hidden' }}>
        <Box sx={{ p: 2, bgcolor: 'grey.50', display: 'flex', alignItems: 'center', gap: 1 }}>
          <EventRepeatOutlinedIcon color="primary" />
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Gastos Recorrentes / Assinaturas ({recorrentes.length})
          </Typography>
        </Box>
        <Divider />
        <List disablePadding>
          {recorrentes.length === 0 ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Nenhum gasto recorrente cadastrado neste mês.
              </Typography>
            </Box>
          ) : (
            recorrentes.map((item, index) => (
              <React.Fragment key={item.id}>
                {index > 0 && <Divider />}
                <ListItem sx={{ py: 1.5, px: 2 }}>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography
                          variant="body1"
                          sx={{
                            fontWeight: 600,
                            textDecoration: item.desconsiderar ? 'line-through' : 'none',
                            color: item.desconsiderar ? 'text.secondary' : 'text.primary',
                          }}
                        >
                          {item.descricao}
                        </Typography>
                        {item.desconsiderar && (
                          <Chip
                            label="Desconsiderado"
                            size="small"
                            color="warning"
                            variant="outlined"
                          />
                        )}
                      </Box>
                    }
                    secondary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                        <Chip
                          label="Recorrente"
                          size="small"
                          color="default"
                          variant="outlined"
                        />
                        <Tooltip
                          title={
                            item.desconsiderar
                              ? 'Gasto desconsiderado. Clique para incluir na fatura.'
                              : 'Clique para desconsiderar este gasto da fatura.'
                          }
                        >
                          <FormControlLabel
                            control={
                              <Checkbox
                                size="small"
                                checked={Boolean(item.desconsiderar)}
                                onChange={() => {
                                  financialStorage.toggleDesconsiderarItemCartao(
                                    mesAtual.id,
                                    item.id,
                                  )
                                  refresh()
                                }}
                                color="warning"
                              />
                            }
                            label={
                              <Typography
                                variant="caption"
                                sx={{
                                  color: item.desconsiderar ? 'warning.dark' : 'text.secondary',
                                  fontWeight: item.desconsiderar ? 700 : 500,
                                }}
                              >
                                Desconsiderar
                              </Typography>
                            }
                            sx={{ m: 0 }}
                          />
                        </Tooltip>
                      </Box>
                    }
                  />

                  <ListItemSecondaryAction>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: 700,
                          textDecoration: item.desconsiderar ? 'line-through' : 'none',
                          color: item.desconsiderar ? 'text.disabled' : 'text.primary',
                        }}
                      >
                        {formatarMoeda(item.valor)}
                      </Typography>

                      <IconButton
                        size="small"
                        title="Editar gasto"
                        onClick={() => handleAbrirEditarItem(item)}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>

                      <IconButton
                        edge="end"
                        size="small"
                        onClick={() => {
                          financialStorage.removerItemCartao(mesAtual.id, item.id)
                          refresh()
                        }}
                      >
                        <DeleteOutlineOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </ListItemSecondaryAction>
                </ListItem>
              </React.Fragment>
            ))
          )}
        </List>
      </Paper>

      {/* Seção 2: Compras Parceladas */}
      <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <Box sx={{ p: 2, bgcolor: 'grey.50', display: 'flex', alignItems: 'center', gap: 1 }}>
          <PaymentsOutlinedIcon color="secondary" />
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Compras Parceladas ({parcelados.length})
          </Typography>
        </Box>
        <Divider />
        <List disablePadding>
          {parcelados.length === 0 ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Nenhum compra parcelada ativa neste mês.
              </Typography>
            </Box>
          ) : (
            parcelados.map((item, index) => (
              <React.Fragment key={item.id}>
                {index > 0 && <Divider />}
                <ListItem sx={{ py: 1.5, px: 2 }}>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography
                          variant="body1"
                          sx={{
                            fontWeight: 600,
                            textDecoration: item.desconsiderar ? 'line-through' : 'none',
                            color: item.desconsiderar ? 'text.secondary' : 'text.primary',
                          }}
                        >
                          {item.descricao}
                        </Typography>
                        {item.desconsiderar && (
                          <Chip
                            label="Desconsiderado"
                            size="small"
                            color="warning"
                            variant="outlined"
                          />
                        )}
                      </Box>
                    }
                    secondary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                        <Chip
                          label={`Parcela ${item.parcelaTexto}`}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                        <Tooltip
                          title={
                            item.desconsiderar
                              ? 'Gasto desconsiderado. Clique para incluir na fatura.'
                              : 'Clique para desconsiderar este gasto da fatura.'
                          }
                        >
                          <FormControlLabel
                            control={
                              <Checkbox
                                size="small"
                                checked={Boolean(item.desconsiderar)}
                                onChange={() => {
                                  financialStorage.toggleDesconsiderarItemCartao(
                                    mesAtual.id,
                                    item.id,
                                  )
                                  refresh()
                                }}
                                color="warning"
                              />
                            }
                            label={
                              <Typography
                                variant="caption"
                                sx={{
                                  color: item.desconsiderar ? 'warning.dark' : 'text.secondary',
                                  fontWeight: item.desconsiderar ? 700 : 500,
                                }}
                              >
                                Desconsiderar
                              </Typography>
                            }
                            sx={{ m: 0 }}
                          />
                        </Tooltip>
                      </Box>
                    }
                  />

                  <ListItemSecondaryAction>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: 700,
                          textDecoration: item.desconsiderar ? 'line-through' : 'none',
                          color: item.desconsiderar ? 'text.disabled' : 'text.primary',
                        }}
                      >
                        {formatarMoeda(item.valor)}
                      </Typography>

                      <IconButton
                        size="small"
                        title="Editar gasto"
                        onClick={() => handleAbrirEditarItem(item)}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>

                      <IconButton
                        edge="end"
                        size="small"
                        onClick={() => {
                          financialStorage.removerItemCartao(mesAtual.id, item.id)
                          refresh()
                        }}
                      >
                        <DeleteOutlineOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </ListItemSecondaryAction>
                </ListItem>
              </React.Fragment>
            ))
          )}
        </List>
      </Paper>

      {/* Diálogo Adicionar Item no Cartão */}
      <Dialog open={openNovoItem} onClose={() => setOpenNovoItem(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Lançar no Cartão</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Descrição"
              placeholder="Ex: Celular, Seguro, Spotify"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              fullWidth
              autoFocus
            />
            <TextField
              label="Valor da parcela ou mensalidade (R$)"
              placeholder="Ex: 79,50"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              fullWidth
            />

            <FormControl>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>
                Tipo de Lançamento
              </Typography>
              <RadioGroup
                row
                value={tipo}
                onChange={(e) => setTipo(e.target.value as 'recorrente' | 'parcelado')}
              >
                <FormControlLabel value="parcelado" control={<Radio />} label="Parcelado" />
                <FormControlLabel value="recorrente" control={<Radio />} label="Recorrente" />
              </RadioGroup>
            </FormControl>

            {tipo === 'parcelado' && (
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  label="Parcela Atual"
                  type="number"
                  value={parcelaAtual}
                  onChange={(e) => setParcelaAtual(e.target.value)}
                  fullWidth
                />
                <TextField
                  label="Total Parcelas"
                  type="number"
                  value={totalParcelas}
                  onChange={(e) => setTotalParcelas(e.target.value)}
                  fullWidth
                />
              </Box>
            )}

            <FormControlLabel
              control={
                <Checkbox
                  checked={desconsiderar}
                  onChange={(e) => setDesconsiderar(e.target.checked)}
                  color="warning"
                />
              }
              label={
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Desconsiderar da conta
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    O valor não entrará na soma da fatura e contas a pagar do mês
                  </Typography>
                </Box>
              }
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenNovoItem(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSalvarItem}>
            Salvar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo Editar Item do Cartão */}
      <Dialog
        open={Boolean(itemEditando)}
        onClose={() => setItemEditando(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Editar Gasto do Cartão</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Descrição"
              value={editDescricao}
              onChange={(e) => setEditDescricao(e.target.value)}
              fullWidth
              autoFocus
            />
            <TextField
              label="Valor (R$)"
              value={editValor}
              onChange={(e) => setEditValor(e.target.value)}
              fullWidth
            />

            <FormControl>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>
                Tipo de Lançamento
              </Typography>
              <RadioGroup
                row
                value={editTipo}
                onChange={(e) => setEditTipo(e.target.value as 'recorrente' | 'parcelado')}
              >
                <FormControlLabel value="parcelado" control={<Radio />} label="Parcelado" />
                <FormControlLabel value="recorrente" control={<Radio />} label="Recorrente" />
              </RadioGroup>
            </FormControl>

            {editTipo === 'parcelado' && (
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  label="Parcela Atual"
                  type="number"
                  value={editParcelaAtual}
                  onChange={(e) => setEditParcelaAtual(e.target.value)}
                  fullWidth
                />
                <TextField
                  label="Total Parcelas"
                  type="number"
                  value={editTotalParcelas}
                  onChange={(e) => setEditTotalParcelas(e.target.value)}
                  fullWidth
                />
              </Box>
            )}

            <FormControlLabel
              control={
                <Checkbox
                  checked={editDesconsiderar}
                  onChange={(e) => setEditDesconsiderar(e.target.checked)}
                  color="warning"
                />
              }
              label={
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Desconsiderar da conta
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    O valor não entrará na soma da fatura e contas a pagar do mês
                  </Typography>
                </Box>
              }
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setItemEditando(null)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSalvarEdicaoItem}>
            Salvar Alterações
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default CartaoPage
