import React, { useState } from 'react'

import { DespesaFixa } from '@/shared/models/financial.model'
import { financialStorage } from '@/shared/services/financial-storage.service'
import {
  converterValorMonetario,
  formatarValorMonetarioInput,
  mascararValorMonetario,
  validarDiaDoMes,
} from '@/shared/utils/currency.utils'
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import EventRepeatOutlinedIcon from '@mui/icons-material/EventRepeatOutlined'
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

const categorias = [
  { id: 'moradia', nome: 'Moradia' },
  { id: 'servicos', nome: 'Serviços' },
  { id: 'transporte', nome: 'Transporte' },
  { id: 'outros', nome: 'Outros' },
]

const DespesasFixasPanel: React.FC = () => {
  const [, setTick] = useState(0)
  const despesas = financialStorage.getState().despesasFixas ?? []
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editando, setEditando] = useState<DespesaFixa | null>(null)
  const [descricao, setDescricao] = useState('')
  const [valor, setValor] = useState('')
  const [categoria, setCategoria] = useState('moradia')
  const [vencimento, setVencimento] = useState('')
  const valorNumerico = converterValorMonetario(valor)
  const formularioValido =
    Boolean(descricao.trim()) &&
    Number.isFinite(valorNumerico) &&
    valorNumerico > 0 &&
    validarDiaDoMes(vencimento)

  const limparFormulario = () => {
    setEditando(null)
    setDescricao('')
    setValor('')
    setCategoria('moradia')
    setVencimento('')
  }

  const abrirCadastro = (despesa?: DespesaFixa) => {
    if (despesa) {
      setEditando(despesa)
      setDescricao(despesa.descricao)
      setValor(formatarValorMonetarioInput(despesa.valor))
      setCategoria(despesa.categoria ?? 'moradia')
      setVencimento(despesa.vencimento ?? '')
    } else {
      limparFormulario()
    }
    setDialogOpen(true)
  }

  const salvar = () => {
    const valorNumerico = converterValorMonetario(valor)
    if (
      !descricao.trim() ||
      !Number.isFinite(valorNumerico) ||
      valorNumerico <= 0 ||
      !validarDiaDoMes(vencimento)
    )
      return

    const dados = {
      descricao: descricao.trim(),
      valor: valorNumerico,
      categoria,
      vencimento: vencimento || undefined,
    }

    if (editando) financialStorage.atualizarDespesaFixa(editando.id, dados)
    else financialStorage.adicionarDespesaFixa(dados)

    setDialogOpen(false)
    limparFormulario()
    setTick((tick) => tick + 1)
  }

  const remover = (id: string) => {
    financialStorage.removerDespesaFixa(id)
    setTick((tick) => tick + 1)
  }

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto' }}>
      <Card sx={{ borderRadius: 3, mb: 2 }}>
        <CardContent sx={{ p: 2.5 }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'stretch', sm: 'center' },
              gap: 1.5,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <EventRepeatOutlinedIcon color="primary" />
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Cadastro de despesas fixas
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  São copiadas para cada novo mês que você abrir.
                </Typography>
              </Box>
            </Box>
            <Button
              variant="contained"
              size="small"
              startIcon={<AddCircleOutlinedIcon />}
              onClick={() => abrirCadastro()}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              Adicionar
            </Button>
          </Box>

          {despesas.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              Nenhuma despesa fixa cadastrada.
            </Typography>
          ) : (
            <List disablePadding sx={{ mt: 1 }}>
              {despesas.map((despesa) => (
                <ListItem key={despesa.id} divider sx={{ px: 0 }}>
                  <ListItemText
                    primary={despesa.descricao}
                    secondary={`${despesa.categoria ?? 'outros'}${despesa.vencimento ? ` · vence dia ${despesa.vencimento}` : ''}`}
                  />
                  <ListItemSecondaryAction>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography sx={{ fontWeight: 700 }} color="error.main">
                        {new Intl.NumberFormat('pt-BR', {
                          style: 'currency',
                          currency: 'BRL',
                        }).format(despesa.valor)}
                      </Typography>
                      <IconButton
                        size="small"
                        aria-label={`Editar ${despesa.descricao}`}
                        onClick={() => abrirCadastro(despesa)}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        aria-label={`Excluir ${despesa.descricao}`}
                        onClick={() => remover(despesa.id)}
                      >
                        <DeleteOutlineOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{editando ? 'Editar despesa fixa' : 'Nova despesa fixa'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Descrição"
              value={descricao}
              onChange={(event) => setDescricao(event.target.value)}
              required
              error={!descricao.trim()}
              slotProps={{ htmlInput: { maxLength: 80 } }}
              autoFocus
              fullWidth
            />
            <TextField
              label="Valor (R$)"
              value={valor}
              onChange={(event) => setValor(mascararValorMonetario(event.target.value))}
              required
              error={!Number.isFinite(valorNumerico) || valorNumerico <= 0}
              helperText="Informe um valor maior que R$ 0,00."
              slotProps={{ htmlInput: { inputMode: 'decimal' } }}
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel id="despesa-fixa-categoria-label">Categoria</InputLabel>
              <Select
                labelId="despesa-fixa-categoria-label"
                value={categoria}
                label="Categoria"
                onChange={(event) => setCategoria(event.target.value)}
              >
                {categorias.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.nome}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Dia do vencimento (opcional)"
              type="text"
              value={vencimento}
              onChange={(event) => setVencimento(event.target.value.replace(/\D/g, '').slice(0, 2))}
              error={!validarDiaDoMes(vencimento)}
              helperText={!validarDiaDoMes(vencimento) ? 'Informe um dia entre 1 e 31.' : ' '}
              slotProps={{ htmlInput: { inputMode: 'numeric' } }}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={salvar} disabled={!formularioValido}>
            Salvar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default DespesasFixasPanel
