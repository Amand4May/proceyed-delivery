import { describe, expect, it } from 'vitest'
import cardapio from '@/mocks/data/cardapio.json'
import type { Produto } from '@/types'
import { cartReducer, totalDoCarrinho } from './cartReducer'

const produtos = cardapio.produtos as Produto[]
const produto = (id: number) => produtos.find((p) => p.id === id)!

const adicionar = (id: number, quantidade: number) =>
  ({ tipo: 'adicionar', produto: produto(id), quantidade }) as const

describe('cartReducer', () => {
  it('adiciona e junta itens iguais na mesma linha', () => {
    const itens = cartReducer(cartReducer([], adicionar(1, 1)), adicionar(1, 2))
    expect(itens).toHaveLength(1)
    expect(itens[0].quantidade).toBe(3)
  })

  it('separa em linhas quando os adicionais mudam', () => {
    const bacon = produto(1).adicionais[0]
    const itens = cartReducer(cartReducer([], adicionar(1, 1)), {
      ...adicionar(1, 1),
      adicionais: [bacon],
    })
    expect(itens).toHaveLength(2)
    // 34,90 + (34,90 + 6,00)
    expect(totalDoCarrinho(itens)).toBe(75.8)
  })

  it('não passa do estoque', () => {
    const itens = cartReducer([], adicionar(11, 10)) // estoque 2
    expect(itens[0].quantidade).toBe(2)
    expect(cartReducer(itens, adicionar(11, 1))).toBe(itens)
  })

  it('ignora produto indisponível ou esgotado', () => {
    expect(cartReducer([], adicionar(5, 1))).toEqual([])
    expect(cartReducer([], adicionar(16, 1))).toEqual([])
  })

  it.each([0, -1, 1.5, NaN])('recusa a quantidade %s', (quantidade) => {
    const itens = cartReducer([], adicionar(1, 2))
    const { chave } = itens[0]
    expect(cartReducer(itens, { tipo: 'alterarQuantidade', chave, quantidade })).toBe(
      itens,
    )
  })

  it('não altera o estado anterior', () => {
    const antes = cartReducer([], adicionar(1, 1))
    const depois = cartReducer(antes, adicionar(1, 1))
    expect(antes[0].quantidade).toBe(1)
    expect(depois[0].quantidade).toBe(2)
  })

  it('remove e limpa', () => {
    const itens = cartReducer(cartReducer([], adicionar(1, 1)), adicionar(12, 1))
    expect(cartReducer(itens, { tipo: 'remover', chave: itens[0].chave })).toHaveLength(1)
    expect(cartReducer(itens, { tipo: 'limpar' })).toEqual([])
  })
})
