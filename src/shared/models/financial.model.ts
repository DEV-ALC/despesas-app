export interface ContaBancaria {
  id: string
  nome: string
  saldo: number
  cor?: string
}

export interface SalarioEntrada {
  id: string
  mesAno: string
  mes: number
  ano: number
  valor: number
  observacao?: string
}

export interface DespesaMes {
  id: string
  descricao: string
  valor: number
  paga: boolean
  categoria?: string
  origem?: 'manual' | 'cartao' | 'dia_a_dia'
  vencimento?: string
  dataPagamento?: string
}

export interface DespesaFixa {
  id: string
  descricao: string
  valor: number
  categoria?: string
  vencimento?: string
}

export interface DespesaCartao {
  id: string
  descricao: string
  valor: number
  tipo: 'recorrente' | 'parcelado'
  parcelaAtual?: number
  totalParcelas?: number
  parcelaTexto: string
  cartao?: string
  desconsiderar?: boolean
}

export interface GastoDiaADiaItem {
  id: string
  descricao: string
  valor: number
  data: string
  categoria?: string
}

export interface MesFinanceiro {
  id: string
  nome: string
  label: string
  mes: number
  ano: number
  metaPoupanca: number
  metaDiaADia: number
  saldoAtualManual?: number
  contas: DespesaMes[]
  itensCartao: DespesaCartao[]
  gastosDiaADia: GastoDiaADiaItem[]
}

export interface FinancialState {
  contasBancarias: ContaBancaria[]
  despesasFixas: DespesaFixa[]
  salarios: SalarioEntrada[]
  meses: MesFinanceiro[]
  mesSelecionadoId: string
  metaPoupancaPadrao: number
  metaDiaADiaPadrao: number
}
