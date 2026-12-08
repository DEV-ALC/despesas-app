import { FinancialState } from '@/shared/models/financial.model'

export const INITIAL_FINANCIAL_STATE: FinancialState = {
  contasBancarias: [],
  despesasFixas: [],
  salarios: [],
  meses: [],
  mesSelecionadoId: '',
  metaPoupancaPadrao: 0,
  metaDiaADiaPadrao: 0,
}
