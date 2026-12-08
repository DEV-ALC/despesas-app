import { useState } from 'react'
import { useNavigate } from 'react-router'

import { AppRoutePath } from '@/shared/enums/routes.enum'
import { financialStorage } from '@/shared/services/financial-storage.service'
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined'
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined'
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined'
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
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

type EmptyMonthStateProps = {
  title: string
  description: string
  allowSetupFirst?: boolean
  onMonthCreated?: () => void
}

const months = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

export default function EmptyMonthState({
  title,
  description,
  allowSetupFirst = false,
  onMonthCreated,
}: EmptyMonthStateProps) {
  const navigate = useNavigate()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())

  const handleCreateMonth = () => {
    financialStorage.criarNovoMes(year, month)
    setDialogOpen(false)

    void financialStorage
      .recarregarDadosRemotos()
      .then(() => {
        if (onMonthCreated) onMonthCreated()
        else void navigate(AppRoutePath.MENU)
      })
      .catch((error: unknown) => {
        console.error('Falha ao recarregar o mês criado', error)
        if (onMonthCreated) onMonthCreated()
        else void navigate(AppRoutePath.MENU)
      })
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 760, mx: 'auto' }}>
      <Card sx={{ borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
            {title}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3, maxWidth: 560 }}>
            {description}
          </Typography>

          {allowSetupFirst && (
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 3 }}>
              <Button
                variant="outlined"
                startIcon={<AccountBalanceOutlinedIcon />}
                onClick={() => void navigate(AppRoutePath.ENTRADAS)}
              >
                Configurar contas e entradas
              </Button>
              <Button
                variant="outlined"
                startIcon={<FlagOutlinedIcon />}
                onClick={() => void navigate(AppRoutePath.ACCOUNT)}
              >
                Configurar metas padrão
              </Button>
            </Stack>
          )}

          <Button
            variant="contained"
            startIcon={<AddCircleOutlinedIcon />}
            onClick={() => setDialogOpen(true)}
          >
            Criar primeiro mês
          </Button>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Criar mês</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel id="primeiro-mes-label">Mês</InputLabel>
              <Select
                labelId="primeiro-mes-label"
                value={month}
                label="Mês"
                onChange={(event) => setMonth(Number(event.target.value))}
              >
                {months.map((monthName, index) => (
                  <MenuItem key={monthName} value={index + 1}>
                    {monthName}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Ano"
              type="number"
              value={year}
              onChange={(event) => setYear(Number(event.target.value))}
              required
              error={!Number.isInteger(year) || year < 1900 || year > 2100}
              helperText="Informe um ano entre 1900 e 2100."
              slotProps={{ htmlInput: { min: 1900, max: 2100, step: 1 } }}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleCreateMonth}
            disabled={
              !Number.isInteger(year) || year < 1900 || year > 2100 || month < 1 || month > 12
            }
          >
            Criar mês
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
