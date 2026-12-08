import { FinancialState, MesFinanceiro } from '@/shared/models/financial.model'
import { firestore } from '@/shared/services/firebase'
import {
  collection,
  doc,
  getDocFromServer,
  getDocsFromServer,
  writeBatch,
} from 'firebase/firestore'

type Documento = Record<string, unknown>

const COLECOES = {
  usuarios: 'usuarios',
  configuracoes: 'configuracoes',
  anos: 'anos',
  meses: 'meses',
  contasBancarias: 'contas-bancarias',
  despesasFixas: 'despesas-fixas',
  salarios: 'salarios',
  contasFixas: 'contas-fixas',
  despesasCartao: 'despesas-cartao',
  gastosDiaADia: 'gastos-dia-a-dia',
} as const

const normalizarDocumento = (documento: Documento): Documento =>
  JSON.parse(JSON.stringify(documento)) as Documento

const serializarOrdenado = (valor: unknown): string => {
  if (Array.isArray(valor)) return `[${valor.map(serializarOrdenado).join(',')}]`
  if (valor && typeof valor === 'object') {
    const objeto = valor as Record<string, unknown>
    const entradas = Object.keys(objeto)
      .filter((chave) => objeto[chave] !== undefined)
      .sort()
      .map((chave) => `${JSON.stringify(chave)}:${serializarOrdenado(objeto[chave])}`)
    return `{${entradas.join(',')}}`
  }
  return JSON.stringify(valor) ?? 'null'
}

const nomeNormalizado = (valor: string): string =>
  valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')

const ehContaCartao = (conta: MesFinanceiro['contas'][number]): boolean =>
  conta.origem === 'cartao' || nomeNormalizado(conta.descricao).includes('cartao')

const ehContaDiaADia = (conta: MesFinanceiro['contas'][number]): boolean =>
  conta.origem === 'dia_a_dia' || nomeNormalizado(conta.descricao).includes('dia a dia')

class FinancialFirestoreService {
  private usuarioCarregado: string | null = null
  private documentosCarregados = new Map<string, Documento>()

  public async carregarEstado(usuarioId: string): Promise<FinancialState | null> {
    this.usuarioCarregado = usuarioId
    this.documentosCarregados = new Map()

    const caminhoUsuario = `${COLECOES.usuarios}/${usuarioId}`
    const caminhoConfiguracoes = `${caminhoUsuario}/${COLECOES.configuracoes}/gerais`
    const configuracoesRef = doc(firestore, caminhoConfiguracoes)
    const configuracoesSnapshot = await getDocFromServer(configuracoesRef)
    if (configuracoesSnapshot.exists()) {
      this.documentosCarregados.set(caminhoConfiguracoes, configuracoesSnapshot.data())
    }

    const [bancosSnapshot, despesasFixasSnapshot, salariosSnapshot, anosSnapshot] =
      await Promise.all([
        getDocsFromServer(collection(firestore, caminhoUsuario, COLECOES.contasBancarias)),
        getDocsFromServer(collection(firestore, caminhoUsuario, COLECOES.despesasFixas)),
        getDocsFromServer(collection(firestore, caminhoUsuario, COLECOES.salarios)),
        getDocsFromServer(collection(firestore, caminhoUsuario, COLECOES.anos)),
      ])

    for (const snapshot of [bancosSnapshot, despesasFixasSnapshot, salariosSnapshot]) {
      for (const documento of snapshot.docs) {
        this.documentosCarregados.set(documento.ref.path, documento.data())
      }
    }

    const contasBancarias = bancosSnapshot.docs.map((documento) => ({
      ...documento.data(),
      id: documento.id,
    })) as FinancialState['contasBancarias']
    let despesasFixas = despesasFixasSnapshot.docs.map((documento) => ({
      ...documento.data(),
      id: documento.id,
    })) as FinancialState['despesasFixas']
    const salarios = salariosSnapshot.docs.map((documento) => ({
      ...documento.data(),
      id: documento.id,
    })) as FinancialState['salarios']
    const meses: MesFinanceiro[] = []

    for (const anoSnapshot of anosSnapshot.docs) {
      this.documentosCarregados.set(anoSnapshot.ref.path, anoSnapshot.data())
      const mesesSnapshot = await getDocsFromServer(collection(anoSnapshot.ref, COLECOES.meses))

      for (const mesSnapshot of mesesSnapshot.docs) {
        this.documentosCarregados.set(mesSnapshot.ref.path, mesSnapshot.data())
        const [contasFixasSnapshot, cartaoSnapshot, gastosSnapshot] = await Promise.all([
          getDocsFromServer(collection(mesSnapshot.ref, COLECOES.contasFixas)),
          getDocsFromServer(collection(mesSnapshot.ref, COLECOES.despesasCartao)),
          getDocsFromServer(collection(mesSnapshot.ref, COLECOES.gastosDiaADia)),
        ])

        for (const snapshot of [contasFixasSnapshot, cartaoSnapshot, gastosSnapshot]) {
          for (const documento of snapshot.docs) {
            this.documentosCarregados.set(documento.ref.path, documento.data())
          }
        }

        const dadosMes = mesSnapshot.data()
        const itensCartao = cartaoSnapshot.docs.map((documento) => ({
          ...documento.data(),
          id: documento.id,
        })) as MesFinanceiro['itensCartao']
        const gastosDiaADia = gastosSnapshot.docs.map((documento) => ({
          ...documento.data(),
          id: documento.id,
        })) as MesFinanceiro['gastosDiaADia']
        const contas = contasFixasSnapshot.docs.map((documento) => ({
          ...documento.data(),
          id: documento.id,
        })) as MesFinanceiro['contas']

        const mes: MesFinanceiro = {
          id: `${anoSnapshot.id}-${mesSnapshot.id}`,
          nome: String(dadosMes.nome ?? ''),
          label: String(dadosMes.label ?? ''),
          mes: Number(dadosMes.mes ?? mesSnapshot.id),
          ano: Number(dadosMes.ano ?? anoSnapshot.id),
          metaPoupanca: Number(dadosMes.metaPoupanca ?? 0),
          metaDiaADia: Number(dadosMes.metaDiaADia ?? 0),
          saldoAtualManual:
            typeof dadosMes.saldoAtualManual === 'number' ? dadosMes.saldoAtualManual : undefined,
          contas,
          itensCartao,
          gastosDiaADia,
        }

        const totalCartao = itensCartao
          .filter((item) => !item.desconsiderar)
          .reduce((total, item) => total + (item.valor || 0), 0)
        if (totalCartao > 0) {
          mes.contas.push({
            id: `cartao-${mes.id}`,
            descricao: 'Cartão',
            valor: totalCartao,
            paga: Boolean(dadosMes.contaCartaoPaga),
            dataPagamento: dadosMes.dataPagamentoCartao as string | undefined,
            categoria: 'cartao',
            origem: 'cartao',
          })
        }

        const totalGastosDetalhados = gastosDiaADia.reduce(
          (total, gasto) => total + (gasto.valor || 0),
          0,
        )
        const valorDiaADiaManual = dadosMes.valorDiaADiaManual
        if (totalGastosDetalhados > 0 || typeof valorDiaADiaManual === 'number') {
          mes.contas.push({
            id: `dia-a-dia-${mes.id}`,
            descricao: 'Dia a dia',
            valor: totalGastosDetalhados || Number(valorDiaADiaManual),
            paga: Boolean(dadosMes.contaDiaADiaPaga),
            dataPagamento: dadosMes.dataPagamentoDiaADia as string | undefined,
            categoria: 'dia_a_dia',
            origem: 'dia_a_dia',
          })
        }

        meses.push(mes)
      }
    }

    if (
      !configuracoesSnapshot.exists() &&
      meses.length === 0 &&
      contasBancarias.length === 0 &&
      despesasFixas.length === 0 &&
      salarios.length === 0
    ) {
      return null
    }

    const mesesOrdenados = meses.sort((a, b) => a.id.localeCompare(b.id))
    const configuracoes = configuracoesSnapshot.data() ?? {}
    if (despesasFixas.length === 0 && configuracoes.despesasFixasConfiguradas !== true) {
      const ultimoMes = mesesOrdenados.at(-1)
      despesasFixas = (ultimoMes?.contas ?? [])
        .filter((conta) => !ehContaCartao(conta) && !ehContaDiaADia(conta))
        .map((conta) => ({
          id: conta.id,
          descricao: conta.descricao,
          valor: conta.valor,
          categoria: conta.categoria,
          vencimento: conta.vencimento,
        }))
    }

    return {
      contasBancarias,
      despesasFixas,
      salarios,
      meses: mesesOrdenados,
      mesSelecionadoId: mesesOrdenados.at(-1)?.id ?? '',
      metaPoupancaPadrao: Number(configuracoes.metaPoupancaPadrao ?? 0),
      metaDiaADiaPadrao: Number(configuracoes.metaDiaADiaPadrao ?? 0),
    }
  }

  public async salvarEstado(usuarioId: string, estado: FinancialState): Promise<void> {
    if (this.usuarioCarregado !== usuarioId) {
      this.usuarioCarregado = usuarioId
      this.documentosCarregados = new Map()
    }

    const documentosDesejados = this.criarDocumentos(estado, usuarioId)
    const operacoes: Array<{ caminho: string; dados?: Documento }> = []

    for (const [caminho, dados] of documentosDesejados) {
      const anteriores = this.documentosCarregados.get(caminho)
      if (!anteriores || serializarOrdenado(anteriores) !== serializarOrdenado(dados)) {
        operacoes.push({ caminho, dados })
      }
    }
    for (const caminho of this.documentosCarregados.keys()) {
      if (!documentosDesejados.has(caminho)) operacoes.push({ caminho })
    }

    for (let indice = 0; indice < operacoes.length; indice += 450) {
      const lote = writeBatch(firestore)
      for (const operacao of operacoes.slice(indice, indice + 450)) {
        const referencia = doc(firestore, operacao.caminho)
        if (operacao.dados) lote.set(referencia, operacao.dados)
        else lote.delete(referencia)
      }
      await lote.commit()
    }

    this.documentosCarregados = documentosDesejados
  }

  private criarDocumentos(estado: FinancialState, usuarioId: string): Map<string, Documento> {
    const caminhoUsuario = `${COLECOES.usuarios}/${usuarioId}`
    const documentos = new Map<string, Documento>()
    const adicionar = (caminho: string, dados: Documento) =>
      documentos.set(caminho, normalizarDocumento(dados))

    adicionar(`${caminhoUsuario}/${COLECOES.configuracoes}/gerais`, {
      metaPoupancaPadrao: estado.metaPoupancaPadrao,
      metaDiaADiaPadrao: estado.metaDiaADiaPadrao,
      despesasFixasConfiguradas: true,
    })

    for (const banco of estado.contasBancarias) {
      adicionar(`${caminhoUsuario}/${COLECOES.contasBancarias}/${banco.id}`, {
        nome: banco.nome,
        saldo: banco.saldo,
        cor: banco.cor,
      })
    }

    for (const despesa of estado.despesasFixas ?? []) {
      const { id, ...dados } = despesa
      adicionar(`${caminhoUsuario}/${COLECOES.despesasFixas}/${id}`, dados)
    }

    for (const salario of estado.salarios) {
      adicionar(`${caminhoUsuario}/${COLECOES.salarios}/${salario.id}`, {
        mesAno: salario.mesAno,
        mes: salario.mes,
        ano: salario.ano,
        valor: salario.valor,
        observacao: salario.observacao,
      })
    }

    for (const mes of estado.meses) {
      const anoId = String(mes.ano)
      const mesId = String(mes.mes).padStart(2, '0')
      const caminhoAno = `${caminhoUsuario}/${COLECOES.anos}/${anoId}`
      const caminhoMes = `${caminhoAno}/${COLECOES.meses}/${mesId}`
      const contasFixas = mes.contas.filter(
        (conta) => !ehContaCartao(conta) && !ehContaDiaADia(conta),
      )
      const contaCartao = mes.contas.find(ehContaCartao)
      const contaDiaADia = mes.contas.find(ehContaDiaADia)
      const somaGastosDiaADia = mes.gastosDiaADia.reduce(
        (total, gasto) => total + (gasto.valor || 0),
        0,
      )

      adicionar(caminhoAno, { ano: mes.ano })
      adicionar(caminhoMes, {
        nome: mes.nome,
        label: mes.label,
        mes: mes.mes,
        ano: mes.ano,
        metaPoupanca: mes.metaPoupanca,
        metaDiaADia: mes.metaDiaADia,
        saldoAtualManual: mes.saldoAtualManual,
        contaCartaoPaga: contaCartao?.paga ?? false,
        dataPagamentoCartao: contaCartao?.dataPagamento,
        contaDiaADiaPaga: contaDiaADia?.paga ?? false,
        dataPagamentoDiaADia: contaDiaADia?.dataPagamento,
        valorDiaADiaManual: somaGastosDiaADia > 0 ? undefined : contaDiaADia?.valor,
      })

      for (const conta of contasFixas) {
        const { id, ...dados } = conta
        adicionar(`${caminhoMes}/${COLECOES.contasFixas}/${id}`, dados)
      }
      for (const item of mes.itensCartao) {
        const { id, ...dados } = item
        adicionar(`${caminhoMes}/${COLECOES.despesasCartao}/${id}`, dados)
      }
      for (const gasto of mes.gastosDiaADia) {
        const { id, ...dados } = gasto
        adicionar(`${caminhoMes}/${COLECOES.gastosDiaADia}/${id}`, dados)
      }
    }

    return documentos
  }
}

export const financialFirestore = new FinancialFirestoreService()
