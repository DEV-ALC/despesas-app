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
