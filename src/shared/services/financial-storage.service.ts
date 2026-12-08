import { INITIAL_FINANCIAL_STATE } from '@/shared/consts/seed-data.const'
import {
  ContaBancaria,
  DespesaFixa,
  DespesaCartao,
  DespesaMes,
  FinancialState,
  GastoDiaADiaItem,
  MesFinanceiro,
  SalarioEntrada,
} from '@/shared/models/financial.model'
import { financialFirestore } from '@/shared/services/financial-firestore.service'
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

const chaveMesSelecionado = (usuarioId: string) => `despesas_pessoais_mes_selecionado_${usuarioId}`

export interface ResumoCalculado {
  totalAPagar: number
  totalPago: number
  totalPagasAPagar: number
  saldoBase: number
  saldoFinal: number
  salarioPeriodo: number
  baseFechamento: 'bancos' | 'salario'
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
  private userId: string | null = null
  private remoteWriteQueue: Promise<void> = Promise.resolve()
  private syncError: unknown = null

  public async carregarDadosRemotos(userId: string): Promise<void> {
    await this.remoteWriteQueue
    this.userId = userId
    const estadoEstruturado = await financialFirestore.carregarEstado(userId)

    if (estadoEstruturado) {
      this.state = estadoEstruturado
      this.restaurarMesSelecionadoLocal(userId)
      return
    }

    this.state = this.clonarEstadoInicial()
    this.restaurarMesSelecionadoLocal(userId)
    this.persist()
    await this.remoteWriteQueue
  }

  public desvincularUsuario(): void {
    this.userId = null
    this.state = null
  }

  public getState(): FinancialState {
    if (this.state) return this.state

    this.state = this.clonarEstadoInicial()
    this.persist()
    return this.state
  }

  private clonarEstadoInicial(): FinancialState {
    return JSON.parse(JSON.stringify(INITIAL_FINANCIAL_STATE)) as FinancialState
  }

  public saveState(newState: FinancialState): void {
    this.state = newState
    this.persist()
  }

  public async sincronizarAgora(): Promise<void> {
    this.persist()
    await this.remoteWriteQueue
    if (this.syncError) throw this.syncError
  }

  public async recarregarDadosRemotos(): Promise<void> {
    const usuarioId = this.userId
    if (!usuarioId) return

    await this.remoteWriteQueue
    if (this.syncError) throw this.syncError
    try {
      await this.carregarDadosRemotos(usuarioId)
      this.syncError = null
      this.publicarEstadoSincronizacao('ok')
    } catch (error) {
      this.syncError = error
      this.publicarEstadoSincronizacao(
        'erro',
        'Não foi possível confirmar o novo mês no Firestore. Verifique a conexão e tente novamente.',
      )
      throw error
    }
  }

  public resetToInitial(): FinancialState {
    this.state = JSON.parse(JSON.stringify(INITIAL_FINANCIAL_STATE)) as FinancialState
    this.limparMesSelecionadoLocal()
    this.persist()
    return this.state
  }

  private persist(): void {
    if (!this.state || !this.userId) return

    const usuarioId = this.userId
    const estadoParaSalvar = JSON.parse(JSON.stringify(this.state)) as FinancialState
    this.remoteWriteQueue = this.remoteWriteQueue
      .catch(() => undefined)
      .then(() => financialFirestore.salvarEstado(usuarioId, estadoParaSalvar))
      .then(() => {
        this.syncError = null
        this.publicarEstadoSincronizacao('ok')
      })
      .catch((error: unknown) => {
        this.syncError = error
        console.error('Erro ao sincronizar dados com o Firebase', error)
        const codigo = (error as { code?: string } | null)?.code
        const mensagem =
          codigo === 'permission-denied'
            ? 'O Firestore recusou o salvamento. Confira as regras publicadas.'
            : 'A alteração não foi salva na nuvem. Verifique a conexão e tente sincronizar novamente.'
        this.publicarEstadoSincronizacao('erro', mensagem)
      })
  }

  private publicarEstadoSincronizacao(status: 'ok' | 'erro', mensagem?: string): void {
    if (typeof window === 'undefined') return
    window.dispatchEvent(
      new CustomEvent('financial-sync-status', {
        detail: { status, mensagem },
      }),
    )
  }

  public getMesSelecionado(): MesFinanceiro | null {
    const s = this.getState()
    const mes = s.meses.find((m) => m.id === s.mesSelecionadoId)
    return mes ?? s.meses[s.meses.length - 1] ?? null
  }

  public setMesSelecionado(mesId: string): void {
    const s = this.getState()
    if (!s.meses.some((mes) => mes.id === mesId)) return
    s.mesSelecionadoId = mesId
    this.salvarMesSelecionadoLocal(mesId)
  }

  private restaurarMesSelecionadoLocal(usuarioId: string): void {
    if (!this.state) return

    let mesLocal: string | null = null
    try {
      mesLocal = localStorage.getItem(chaveMesSelecionado(usuarioId))
    } catch {
      // Sem preferência local, o app seleciona o mês mais recente.
    }

    const mesExiste = this.state.meses.some((mes) => mes.id === mesLocal)
    this.state.mesSelecionadoId = mesExiste
      ? (mesLocal as string)
      : (this.state.meses.at(-1)?.id ?? '')

    if (this.state.mesSelecionadoId) this.salvarMesSelecionadoLocal(this.state.mesSelecionadoId)
    else this.limparMesSelecionadoLocal(usuarioId)
  }

  private salvarMesSelecionadoLocal(mesId: string): void {
    if (!this.userId) return
    try {
      localStorage.setItem(chaveMesSelecionado(this.userId), mesId)
    } catch {
      // A seleção continua aplicada em memória nesta sessão.
    }
  }

  private limparMesSelecionadoLocal(usuarioId = this.userId): void {
    if (!usuarioId) return
    try {
      localStorage.removeItem(chaveMesSelecionado(usuarioId))
    } catch {
      // A ausência da preferência não impede o uso do app.
    }
  }

  public getTotalReservaBancos(): number {
    const s = this.getState()
    return s.contasBancarias.reduce((acc, b) => acc + (b.saldo || 0), 0)
  }

  private getSalarioDoMes(mes: MesFinanceiro): number {
    const salarios = this.getState().salarios
    return salarios
      .filter((salario) => {
        const periodo = /^(\d{1,2})\/(\d{4})$/.exec(String(salario.mesAno ?? '').trim())
        const mesSalario = periodo ? Number(periodo[1]) : salario.mes
        const anoSalario = periodo ? Number(periodo[2]) : salario.ano
        return mesSalario === mes.mes && anoSalario === mes.ano
      })
      .reduce((total, salario) => total + (salario.valor || 0), 0)
  }

  public adicionarDespesaFixa(dados: Omit<DespesaFixa, 'id'>): void {
    const estado = this.getState()
    estado.despesasFixas ??= []
    estado.despesasFixas.push({
      ...dados,
      id: `despesa-fixa-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    })
    this.saveState(estado)
  }

  public atualizarDespesaFixa(id: string, dados: Partial<Omit<DespesaFixa, 'id'>>): void {
    const estado = this.getState()
    const despesa = (estado.despesasFixas ?? []).find((item) => item.id === id)
    if (!despesa) return
    Object.assign(despesa, dados)
    this.saveState(estado)
  }

  public removerDespesaFixa(id: string): void {
    const estado = this.getState()
    estado.despesasFixas = (estado.despesasFixas ?? []).filter((item) => item.id !== id)
    this.saveState(estado)
  }

  public calcularResumo(mes: MesFinanceiro): ResumoCalculado {
    const totalAPagar = mes.contas
      .filter((c) => !c.paga)
      .reduce((acc, c) => acc + (c.valor || 0), 0)

    const totalPago = mes.contas.filter((c) => c.paga).reduce((acc, c) => acc + (c.valor || 0), 0)

    const totalPagasAPagar = totalAPagar + totalPago

    const salarioPeriodo = this.getSalarioDoMes(mes)
    const agora = new Date()
    const mesAtual = mes.ano === agora.getFullYear() && mes.mes === agora.getMonth() + 1
    const baseFechamento = mesAtual ? 'bancos' : 'salario'
    const saldoBase = mesAtual
      ? (mes.saldoAtualManual ?? this.getTotalReservaBancos())
      : salarioPeriodo
    const saldoFinal = mesAtual ? saldoBase - totalAPagar : saldoBase - totalPagasAPagar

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
    const gastoDiaADiaAtual = somaItensDiaADia > 0 ? somaItensDiaADia : contaDiaADia?.valor || 0

    // Restante da meta do dia a dia
    const saldoDiaADiaRestante = mes.metaDiaADia - gastoDiaADiaAtual

    return {
      totalAPagar,
      totalPago,
      totalPagasAPagar,
      saldoBase,
      saldoFinal,
      salarioPeriodo,
      baseFechamento,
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
    if (existente) {
      s.mesSelecionadoId = id
      this.salvarMesSelecionadoLocal(id)
      return existente
    }

    const mesAnteriorNumero = mesNumero === 1 ? 12 : mesNumero - 1
    const anoAnterior = mesNumero === 1 ? ano - 1 : ano
    const idMesAnterior = `${anoAnterior}-${String(mesAnteriorNumero).padStart(2, '0')}`
    const mesAnterior =
      s.meses.find((mes) => mes.id === idMesAnterior) ??
      s.meses
        .filter((mes) => mes.id < id)
        .sort((mesA, mesB) => mesA.id.localeCompare(mesB.id))
        .at(-1)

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

    const novasContas: DespesaMes[] = (s.despesasFixas ?? []).map((despesa) => ({
      ...despesa,
      id: `conta-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      paga: false,
      origem: 'manual',
    }))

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
    s.meses.sort((mesA, mesB) => mesA.id.localeCompare(mesB.id))
    s.mesSelecionadoId = id
    this.salvarMesSelecionadoLocal(id)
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
    dados: { mesAno?: string; mes?: number; ano?: number; valor?: number; observacao?: string },
  ): void {
    const s = this.getState()
    const salario = s.salarios.find((s1) => s1.id === salarioId)
    if (!salario) return

    if (dados.mesAno !== undefined && dados.mesAno.trim()) {
      salario.mesAno = dados.mesAno.trim()
    }
    if (dados.mes !== undefined) salario.mes = dados.mes
    if (dados.ano !== undefined) salario.ano = dados.ano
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

  public atualizarItemCartao(mesId: string, itemId: string, dados: Partial<DespesaCartao>): void {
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

  public importarBackupJson(jsonString: string): boolean {
    try {
      const parsed = JSON.parse(jsonString) as FinancialState
      if (!parsed || !Array.isArray(parsed.meses) || !Array.isArray(parsed.contasBancarias)) {
        throw new Error('Formato de dados inválido')
      }
      parsed.despesasFixas ??= []
      this.saveState(parsed)
      return true
    } catch (e) {
      console.error('Falha ao importar backup', e)
      return false
    }
  }
}

export const financialStorage = new FinancialStorageService()
