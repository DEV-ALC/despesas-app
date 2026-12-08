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
  parcelaTexto: string // e.g. "05/24", "Recorrente", "3/6"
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
  id: string // e.g. "2026-11"
  nome: string // e.g. "NOVEMBRO2026"
  label: string // e.g. "Novembro/2026"
  mes: number // 1-12
  ano: number
  metaPoupanca: number // e.g. 10000
  metaDiaADia: number // e.g. 1500
  saldoAtualManual?: number // override if any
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
