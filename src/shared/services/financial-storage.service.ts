import { INITIAL_FINANCIAL_STATE } from '@/shared/consts/seed-data.const'
import {
  ContaBancaria,
  DespesaCartao,
  DespesaMes,
  FinancialState,
  GastoDiaADiaItem,
  MesFinanceiro,
  SalarioEntrada,
} from '@/shared/models/financial.model'

const STORAGE_KEY = 'despesas_pessoais_data_v1'

const NOMES_MESES = [
  'JANEIRO',
  'FEVEREIRO',
  'MARÇO',
  'ABRIL',
  'MAIO',
  'JUNHO',
  'JULHO',
  'AGOSTO',
  'SETEMBRO',
  'OUTUBRO',
  'NOVEMBRO',
  'DEZEMBRO',
]

const LABELS_MESES = [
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

export interface ResumoCalculado {
  totalAPagar: number
  totalPago: number
  totalPagasAPagar: number
  saldoAtual: number
  saldoFinal: number
  metaPoupanca: number
  faltaPoupanca: number
  totalCartao: number
  totalCartaoDesconsiderado: number
  gastoDiaADiaAtual: number
  metaDiaADia: number
  saldoDiaADiaRestante: number
}

class FinancialStorageService {
  private state: FinancialState | null = null

  public getState(): FinancialState {
    if (this.state) return this.state

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        this.state = JSON.parse(stored) as FinancialState
        return this.state
      }
    } catch {
      // LocalStorage unavailable, fallback to initial state
    }

    this.state = JSON.parse(JSON.stringify(INITIAL_FINANCIAL_STATE)) as FinancialState
    this.persist()
    return this.state
  }

  public saveState(newState: FinancialState): void {
    this.state = newState
    this.persist()
  }

  public resetToInitial(): FinancialState {
    this.state = JSON.parse(JSON.stringify(INITIAL_FINANCIAL_STATE)) as FinancialState
    this.persist()
    return this.state
  }

  private persist(): void {
    try {
      if (this.state) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state))
      }
    } catch (e) {
      console.warn('Erro ao salvar no localStorage', e)
    }
  }

  public getMesSelecionado(): MesFinanceiro {
    const s = this.getState()
    const mes = s.meses.find((m) => m.id === s.mesSelecionadoId)
    return mes ?? s.meses[s.meses.length - 1]
  }

  public setMesSelecionado(mesId: string): void {
    const s = this.getState()
    s.mesSelecionadoId = mesId
    this.saveState(s)
  }

  public getTotalReservaBancos(): number {
    const s = this.getState()
    return s.contasBancarias.reduce((acc, b) => acc + (b.saldo || 0), 0)
  }

  public calcularResumo(mes: MesFinanceiro): ResumoCalculado {
    const totalAPagar = mes.contas
      .filter((c) => !c.paga)
      .reduce((acc, c) => acc + (c.valor || 0), 0)

    const totalPago = mes.contas.filter((c) => c.paga).reduce((acc, c) => acc + (c.valor || 0), 0)

    const totalPagasAPagar = totalAPagar + totalPago

    // Saldo atual: se o mês tiver um saldo manual definido usa ele, senão usa a soma de reservas
    const saldoAtual = mes.saldoAtualManual ?? this.getTotalReservaBancos()

    // Regra da planilha: Saldo Final = Saldo Atual - Total a Pagar
    const saldoFinal = saldoAtual - totalAPagar

    // Regra da planilha: Falta = Meta Poupança - Saldo Final
    const faltaPoupanca = mes.metaPoupanca - saldoFinal

    const totalCartao = mes.itensCartao
      .filter((it) => !it.desconsiderar)
      .reduce((acc, it) => acc + (it.valor || 0), 0)

    const totalCartaoDesconsiderado = mes.itensCartao
      .filter((it) => !!it.desconsiderar)
      .reduce((acc, it) => acc + (it.valor || 0), 0)

    // Gastos do dia a dia acumulados:
    // Se houver lançamentos picados, soma eles; senão, usa o valor da conta "Dia a dia" do mês
    const somaItensDiaADia = mes.gastosDiaADia.reduce((acc, g) => acc + (g.valor || 0), 0)
    const contaDiaADia = mes.contas.find(
      (c) => c.origem === 'dia_a_dia' || c.descricao.toLowerCase().includes('dia a dia'),
    )
    const gastoDiaADiaAtual = somaItensDiaADia > 0 ? somaItensDiaADia : (contaDiaADia?.valor || 0)

    // Restante da meta do dia a dia
    const saldoDiaADiaRestante = mes.metaDiaADia - gastoDiaADiaAtual

    return {
      totalAPagar,
      totalPago,
      totalPagasAPagar,
      saldoAtual,
      saldoFinal,
      metaPoupanca: mes.metaPoupanca,
      faltaPoupanca,
      totalCartao,
      totalCartaoDesconsiderado,
      gastoDiaADiaAtual,
      metaDiaADia: mes.metaDiaADia,
      saldoDiaADiaRestante,
    }
  }

  public sincronizarContaComposicao(mes: MesFinanceiro): void {
    // Sincroniza o total do cartão (desconsiderando os marcados) com a conta "Cartão" na lista de contas do mês
    const totalCartao = mes.itensCartao
      .filter((it) => !it.desconsiderar)
      .reduce((acc, it) => acc + (it.valor || 0), 0)
    let contaCartao = mes.contas.find(
      (c) =>
        c.origem === 'cartao' ||
        c.descricao.toLowerCase().includes('cartão') ||
        c.descricao.toLowerCase().includes('cartao'),
    )

    if (totalCartao > 0) {
      if (!contaCartao) {
        contaCartao = {
          id: `cartao-${Date.now()}`,
          descricao: 'Cartão',
          valor: totalCartao,
          paga: false,
          categoria: 'cartao',
          origem: 'cartao',
        }
        mes.contas.push(contaCartao)
      } else {
        contaCartao.valor = totalCartao
      }
    } else if (contaCartao) {
      contaCartao.valor = 0
    }

    // Sincroniza a conta do Dia a dia apenas se houver lançamentos individuais
    const totalDiaADia = mes.gastosDiaADia.reduce((acc, g) => acc + (g.valor || 0), 0)
    let contaDiaADia = mes.contas.find(
      (c) => c.origem === 'dia_a_dia' || c.descricao.toLowerCase().includes('dia a dia'),
    )

    if (totalDiaADia > 0) {
      if (!contaDiaADia) {
        contaDiaADia = {
          id: `dia-a-dia-${Date.now()}`,
          descricao: 'Dia a dia',
          valor: totalDiaADia,
          paga: false,
          categoria: 'dia_a_dia',
          origem: 'dia_a_dia',
        }
        mes.contas.push(contaDiaADia)
      } else {
        contaDiaADia.valor = totalDiaADia
      }
    }
  }

  public toggleContaPaga(mesId: string, contaId: string): void {
    const s = this.getState()
    const mes = s.meses.find((m) => m.id === mesId)
    if (!mes) return

    const conta = mes.contas.find((c) => c.id === contaId)
    if (!conta) return

    conta.paga = !conta.paga
    conta.dataPagamento = conta.paga ? new Date().toISOString() : undefined

    this.saveState(s)
  }

  public adicionarConta(mesId: string, conta: Omit<DespesaMes, 'id'>): DespesaMes {
    const s = this.getState()
    const mes = s.meses.find((m) => m.id === mesId)
    if (!mes) throw new Error('Mês não encontrado')

    const nova: DespesaMes = {
      ...conta,
      id: `conta-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    }

    mes.contas.push(nova)
    this.saveState(s)
    return nova
  }

  public removerConta(mesId: string, contaId: string): void {
    const s = this.getState()
    const mes = s.meses.find((m) => m.id === mesId)
    if (!mes) return

    mes.contas = mes.contas.filter((c) => c.id !== contaId)
    this.saveState(s)
  }

  public adicionarItemCartao(mesId: string, item: Omit<DespesaCartao, 'id'>): DespesaCartao {
    const s = this.getState()
    const mes = s.meses.find((m) => m.id === mesId)
    if (!mes) throw new Error('Mês não encontrado')

    const novo: DespesaCartao = {
      ...item,
      id: `cartao-item-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    }

    mes.itensCartao.push(novo)
    this.sincronizarContaComposicao(mes)
    this.saveState(s)
    return novo
  }

  public removerItemCartao(mesId: string, itemId: string): void {
    const s = this.getState()
    const mes = s.meses.find((m) => m.id === mesId)
    if (!mes) return

    mes.itensCartao = mes.itensCartao.filter((it) => it.id !== itemId)
    this.sincronizarContaComposicao(mes)
    this.saveState(s)
  }

  public adicionarGastoDiaADia(
    mesId: string,
    gasto: Omit<GastoDiaADiaItem, 'id'>,
  ): GastoDiaADiaItem {
    const s = this.getState()
    const mes = s.meses.find((m) => m.id === mesId)
    if (!mes) throw new Error('Mês não encontrado')

    const novo: GastoDiaADiaItem = {
      ...gasto,
      id: `gasto-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    }

    mes.gastosDiaADia.push(novo)
    this.sincronizarContaComposicao(mes)
    this.saveState(s)
    return novo
  }

  public removerGastoDiaADia(mesId: string, gastoId: string): void {
    const s = this.getState()
    const mes = s.meses.find((m) => m.id === mesId)
    if (!mes) return

    mes.gastosDiaADia = mes.gastosDiaADia.filter((g) => g.id !== gastoId)
    this.sincronizarContaComposicao(mes)
    this.saveState(s)
  }

  public atualizarSaldoBanco(bancoId: string, novoSaldo: number): void {
    const s = this.getState()
    const banco = s.contasBancarias.find((b) => b.id === bancoId)
    if (banco) {
      banco.saldo = novoSaldo
      this.saveState(s)
    }
  }

  public adicionarBanco(nome: string, saldo: number, cor?: string): ContaBancaria {
    const s = this.getState()
    const novo: ContaBancaria = {
      id: `banco-${Date.now()}`,
      nome: nome.toUpperCase(),
      saldo,
      cor: cor ?? '#1D405A',
    }
    s.contasBancarias.push(novo)
    this.saveState(s)
    return novo
  }

  public removerBanco(bancoId: string): void {
    const s = this.getState()
    s.contasBancarias = s.contasBancarias.filter((b) => b.id !== bancoId)
    this.saveState(s)
  }

  public adicionarSalario(salario: Omit<SalarioEntrada, 'id'>): SalarioEntrada {
    const s = this.getState()
    const novo: SalarioEntrada = {
      ...salario,
      id: `salario-${Date.now()}`,
    }
    s.salarios.push(novo)
    this.saveState(s)
    return novo
  }

  public removerSalario(salarioId: string): void {
    const s = this.getState()
    s.salarios = s.salarios.filter((s1) => s1.id !== salarioId)
    this.saveState(s)
  }

  public atualizarMetas(mesId: string, metaPoupanca: number, metaDiaADia: number): void {
    const s = this.getState()
    const mes = s.meses.find((m) => m.id === mesId)
    if (mes) {
      mes.metaPoupanca = metaPoupanca
      mes.metaDiaADia = metaDiaADia
    }
    s.metaPoupancaPadrao = metaPoupanca
    s.metaDiaADiaPadrao = metaDiaADia
    this.saveState(s)
  }

  public criarNovoMes(ano: number, mesNumero: number): MesFinanceiro {
    const s = this.getState()
    const mesPad = String(mesNumero).padStart(2, '0')
    const id = `${ano}-${mesPad}`

    const existente = s.meses.find((m) => m.id === id)
    if (existente) return existente

    const mesAnterior = s.meses[s.meses.length - 1]

    // Progredir itens do cartão do mês anterior
    const novosItensCartao: DespesaCartao[] = []
    if (mesAnterior) {
      for (const item of mesAnterior.itensCartao) {
        if (item.tipo === 'recorrente') {
          novosItensCartao.push({
            ...item,
            id: `cartao-item-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          })
        } else if (item.tipo === 'parcelado') {
          const atual = item.parcelaAtual ?? 1
          const total = item.totalParcelas ?? 1
          if (atual < total) {
            const proxAtual = atual + 1
            const padAtual = String(proxAtual).padStart(2, '0')
            const padTotal = String(total).padStart(2, '0')
            novosItensCartao.push({
              ...item,
              id: `cartao-item-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
              parcelaAtual: proxAtual,
              parcelaTexto: `${padAtual}/${padTotal}`,
            })
          }
        }
      }
    }

    // Copiar contas fixas (excluindo dia a dia e cartão que são dinâmicos)
    const novasContas: DespesaMes[] = []
    if (mesAnterior) {
      for (const conta of mesAnterior.contas) {
        if (conta.origem !== 'cartao' && conta.origem !== 'dia_a_dia') {
          novasContas.push({
            ...conta,
            id: `conta-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            paga: false,
            dataPagamento: undefined,
          })
        }
      }
    }

    const novoMes: MesFinanceiro = {
      id,
      nome: `${NOMES_MESES[mesNumero - 1]}${ano}`,
      label: `${LABELS_MESES[mesNumero - 1]}/${ano}`,
      mes: mesNumero,
      ano,
      metaPoupanca: s.metaPoupancaPadrao,
      metaDiaADia: s.metaDiaADiaPadrao,
      contas: novasContas,
      itensCartao: novosItensCartao,
      gastosDiaADia: [],
    }

    this.sincronizarContaComposicao(novoMes)
    s.meses.push(novoMes)
    s.mesSelecionadoId = id
    this.saveState(s)
    return novoMes
  }

  public atualizarConta(
    mesId: string,
    contaId: string,
    dados: { descricao?: string; valor?: number; categoria?: string },
  ): void {
    const s = this.getState()
    const mes = s.meses.find((m) => m.id === mesId)
    if (!mes) return
    const conta = mes.contas.find((c) => c.id === contaId)
    if (!conta) return

    if (dados.descricao !== undefined && dados.descricao.trim()) {
      conta.descricao = dados.descricao.trim()
    }
    if (dados.valor !== undefined && !isNaN(dados.valor)) {
      conta.valor = dados.valor
    }
    if (dados.categoria !== undefined) {
      conta.categoria = dados.categoria
    }

    this.saveState(s)
  }

  public definirValorDiaADia(mesId: string, novoValor: number): void {
    const s = this.getState()
    const mes = s.meses.find((m) => m.id === mesId)
    if (!mes) return

    let conta = mes.contas.find(
      (c) => c.origem === 'dia_a_dia' || c.descricao.toLowerCase().includes('dia a dia'),
    )

    if (conta) {
      conta.valor = novoValor
    } else {
      conta = {
        id: `dia-a-dia-${Date.now()}`,
        descricao: 'Dia a dia',
        valor: novoValor,
        paga: false,
        categoria: 'dia_a_dia',
        origem: 'dia_a_dia',
      }
      mes.contas.push(conta)
    }

    this.saveState(s)
  }

  public atualizarSalario(
    salarioId: string,
    dados: { mesAno?: string; valor?: number; observacao?: string },
  ): void {
    const s = this.getState()
    const salario = s.salarios.find((s1) => s1.id === salarioId)
    if (!salario) return

    if (dados.mesAno !== undefined && dados.mesAno.trim()) {
      salario.mesAno = dados.mesAno.trim()
    }
    if (dados.valor !== undefined && !isNaN(dados.valor)) {
      salario.valor = dados.valor
    }
    if (dados.observacao !== undefined) {
      salario.observacao = dados.observacao.trim() || undefined
    }

    this.saveState(s)
  }

  public toggleDesconsiderarItemCartao(mesId: string, itemId: string): void {
    const s = this.getState()
    const mes = s.meses.find((m) => m.id === mesId)
    if (!mes) return
    const item = mes.itensCartao.find((it) => it.id === itemId)
    if (!item) return

    item.desconsiderar = !item.desconsiderar
    this.sincronizarContaComposicao(mes)
    this.saveState(s)
  }

  public atualizarItemCartao(
    mesId: string,
    itemId: string,
    dados: Partial<DespesaCartao>,
  ): void {
    const s = this.getState()
    const mes = s.meses.find((m) => m.id === mesId)
    if (!mes) return
    const item = mes.itensCartao.find((it) => it.id === itemId)
    if (!item) return

    if (dados.descricao !== undefined && dados.descricao.trim()) {
      item.descricao = dados.descricao.trim()
    }
    if (dados.valor !== undefined && !isNaN(dados.valor)) {
      item.valor = dados.valor
    }
    if (dados.tipo !== undefined) {
      item.tipo = dados.tipo
    }
    if (dados.parcelaAtual !== undefined) {
      item.parcelaAtual = dados.parcelaAtual
    }
    if (dados.totalParcelas !== undefined) {
      item.totalParcelas = dados.totalParcelas
    }
    if (dados.parcelaTexto !== undefined) {
      item.parcelaTexto = dados.parcelaTexto
    }
    if (dados.desconsiderar !== undefined) {
      item.desconsiderar = dados.desconsiderar
    }

    this.sincronizarContaComposicao(mes)
    this.saveState(s)
  }

  public exportarBackup(): void {
    const state = this.getState()
    const json = JSON.stringify(state, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const dataFormatada = new Date().toISOString().split('T')[0]
    a.href = url
    a.download = `despesas_backup_${dataFormatada}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  public importarBackupJson(jsonString: string): boolean {
    try {
      const parsed = JSON.parse(jsonString) as FinancialState
      if (!parsed || !Array.isArray(parsed.meses) || !Array.isArray(parsed.contasBancarias)) {
        throw new Error('Formato de dados inválido')
      }
      this.saveState(parsed)
      return true
    } catch (e) {
      console.error('Falha ao importar backup', e)
      return false
    }
  }
}

export const financialStorage = new FinancialStorageService()
