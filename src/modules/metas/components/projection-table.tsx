import { Fragment } from 'react'

import { MesFinanceiro } from '@/shared/models/financial.model'
import { financialStorage } from '@/shared/services/financial-storage.service'
import { formatarMoeda } from '@/shared/utils/currency.utils'
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined'
import {
  Box,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'

export default function ProjectionTable() {
  const state = financialStorage.getState()
  const mesAtual = financialStorage.getMesSelecionado()
  const mesesPorAno = [...state.meses]
    .sort((a, b) => a.ano - b.ano || a.mes - b.mes)
    .reduce<{ ano: number; meses: MesFinanceiro[] }[]>((grupos, mes) => {
      let grupo = grupos.find((item) => item.ano === mes.ano)
      if (!grupo) {
        grupo = { ano: mes.ano, meses: [] }
        grupos.push(grupo)
      }
      grupo.meses.push(mes)
      return grupos
    }, [])

  return (
    <Paper sx={{ borderRadius: 3, overflow: 'hidden', mt: 3, mb: 3 }}>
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
                Salário
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                Despesas
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                Fechamento Previsto
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {mesesPorAno.map((grupo) => {
              const linhas = grupo.meses.map((mes) => {
                const resumo = financialStorage.calcularResumo(mes)
                const fechamento = resumo.salarioPeriodo - resumo.totalPagasAPagar
                const selecionado = mes.id === mesAtual?.id
                return { mes, resumo, fechamento, selecionado }
              })
              const totalFechamento = linhas.reduce((total, linha) => total + linha.fechamento, 0)

              return (
                <Fragment key={grupo.ano}>
                  <TableRow sx={{ bgcolor: 'action.hover' }}>
                    <TableCell colSpan={4} sx={{ fontWeight: 700 }}>
                      {grupo.ano}
                    </TableCell>
                  </TableRow>
                  {linhas.map(({ mes, resumo, fechamento, selecionado }) => (
                    <TableRow
                      key={mes.id}
                      sx={{ bgcolor: selecionado ? 'rgba(29, 64, 90, 0.08)' : 'inherit' }}
                    >
                      <TableCell sx={{ fontWeight: selecionado ? 700 : 500 }}>
                        {mes.label.split('/')[0]} {selecionado && '⭐'}
                      </TableCell>
                      <TableCell align="right">{formatarMoeda(resumo.salarioPeriodo)}</TableCell>
                      <TableCell align="right">{formatarMoeda(resumo.totalPagasAPagar)}</TableCell>
                      <TableCell
                        align="right"
                        sx={{
                          color: fechamento >= 0 ? 'success.main' : 'error.main',
                          fontWeight: 600,
                        }}
                      >
                        {formatarMoeda(fechamento)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow sx={{ bgcolor: 'grey.50' }}>
                    <TableCell colSpan={3} sx={{ fontWeight: 700 }}>
                      Total {grupo.ano}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      {formatarMoeda(totalFechamento)}
                    </TableCell>
                  </TableRow>
                </Fragment>
              )
            })}
            {mesesPorAno.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                  A projeção mensal aparecerá aqui depois que você criar o primeiro mês.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  )
}
