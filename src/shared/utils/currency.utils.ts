export const formatarMoeda = (valor: number | undefined | null): string => {
  if (valor === undefined || valor === null || isNaN(valor)) {
    return 'R$ 0,00'
  }
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

export const formatarPercentual = (valor: number): string => {
  return `${Math.min(Math.max(valor, 0), 100).toFixed(0)}%`
}

export const mascararValorMonetario = (entrada: string): string => {
  const digitos = entrada.replace(/\D/g, '').slice(0, 14)
  if (!digitos) return entrada.trim().startsWith('-') ? '-' : ''

  const centavos = Number(digitos) / 100
  const valor = entrada.trim().startsWith('-') ? -centavos : centavos
  return valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export const converterValorMonetario = (entrada: string): number => {
  const valor = entrada.trim()
  if (!valor) return Number.NaN

  const normalizado = valor.includes(',')
    ? valor.replace(/\./g, '').replace(',', '.')
    : valor.replace(/[^\d.-]/g, '')
  return Number(normalizado)
}

export const formatarValorMonetarioInput = (valor: number): string =>
  valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const mascararMesAno = (entrada: string): string => {
  const digitos = entrada.replace(/\D/g, '').slice(0, 6)
  return digitos.length > 2 ? `${digitos.slice(0, 2)}/${digitos.slice(2)}` : digitos
}

export const validarMesAno = (entrada: string): { mes: number; ano: number } | null => {
  const correspondencia = /^(0[1-9]|1[0-2])\/(\d{4})$/.exec(entrada)
  if (!correspondencia) return null

  const ano = Number(correspondencia[2])
  if (ano < 1900 || ano > 2100) return null
  return { mes: Number(correspondencia[1]), ano }
}

export const validarDiaDoMes = (entrada: string): boolean => {
  if (!entrada) return true
  const dia = Number(entrada)
  return Number.isInteger(dia) && dia >= 1 && dia <= 31
}
