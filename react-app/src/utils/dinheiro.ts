const formatador = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

/** Formata um valor em reais no padrão brasileiro: 1234.5 → "R$ 1.234,50" (RN-004). */
export function formatarMoeda(valor: number): string {
  return formatador.format(valor)
}

/**
 * Arredonda para centavos.
 * Necessário porque em JavaScript 0.1 + 0.2 = 0.30000000000000004:
 * toda soma ou multiplicação de preços deve passar por aqui.
 */
export function arredondarCentavos(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100
}
