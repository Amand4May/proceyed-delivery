import { describe, expect, it } from 'vitest'
import { arredondarCentavos, formatarMoeda } from './dinheiro'

// O Intl usa um espaço especial (não separável) entre "R$" e o número.
// Trocamos qualquer espaço por espaço comum para o teste ficar legível.
const normalizar = (texto: string) => texto.replace(/\s/g, ' ')

describe('formatarMoeda', () => {
  it('formata no padrão brasileiro, com vírgula e ponto de milhar', () => {
    expect(normalizar(formatarMoeda(1234.5))).toBe('R$ 1.234,50')
  })

  it('mostra sempre dois decimais', () => {
    expect(normalizar(formatarMoeda(7.9))).toBe('R$ 7,90')
  })
})

describe('arredondarCentavos', () => {
  it('corrige o erro de ponto flutuante em somas', () => {
    expect(0.1 + 0.2).not.toBe(0.3)
    expect(arredondarCentavos(0.1 + 0.2)).toBe(0.3)
  })

  it('arredonda multiplicações de preço por quantidade', () => {
    expect(arredondarCentavos(38.9 * 3)).toBe(116.7)
  })
})
