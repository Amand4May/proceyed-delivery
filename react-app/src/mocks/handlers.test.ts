import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import type { DadosCliente, NovoPedido, Pedido, Produto } from '@/types'
import { CHAVE_SIMULACAO, handlers } from './handlers'

const server = setupServer(...handlers)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => localStorage.clear())
afterAll(() => server.close())

const URL_API = 'http://localhost:8080/api'

const cliente: DadosCliente = {
  nome: 'Maria Silva',
  telefone: '(11) 98888-7777',
  email: 'maria@exemplo.com',
  endereco: {
    rua: 'Rua das Flores',
    numero: '10',
    bairro: 'Centro',
    cidade: 'São Paulo',
    cep: '01000-000',
  },
}

function enviar(caminho: string, corpo: unknown, method = 'POST') {
  return fetch(`${URL_API}${caminho}`, { method, body: JSON.stringify(corpo) })
}

function buscar<T>(caminho: string): Promise<T> {
  return fetch(`${URL_API}${caminho}`).then((r) => r.json() as Promise<T>)
}

function pedir(...itens: [produtoId: number, quantidade: number, ...string[]][]) {
  const pedido: NovoPedido = {
    clienteId: 1,
    itens: itens.map(([produtoId, quantidade, ...adicionaisIds]) => ({
      produtoId,
      quantidade,
      adicionaisIds,
    })),
  }
  return enviar('/pedidos', pedido)
}

describe('produtos', () => {
  it('lista o cardápio e responde 404 para produto inexistente', async () => {
    expect(await buscar<Produto[]>('/produtos')).toHaveLength(16)
    expect((await fetch(`${URL_API}/produtos/999`)).status).toBe(404)
  })
})

describe('clientes', () => {
  it('cadastra, busca e atualiza', async () => {
    expect((await enviar('/clientes', cliente)).status).toBe(201)
    const atualizado = await enviar('/clientes/1', { ...cliente, nome: 'Ana' }, 'PUT')
    expect(atualizado.status).toBe(200)
    expect(await buscar('/clientes/1')).toMatchObject({ id: 1, nome: 'Ana' })
  })

  it('responde 422 com os erros por campo', async () => {
    const resposta = await enviar('/clientes', { ...cliente, email: 'errado' })
    expect(resposta.status).toBe(422)
    expect(await resposta.json()).toMatchObject({
      codigo: 'VALIDACAO',
      campos: { email: expect.any(String) },
    })
  })
})

describe('pedidos', () => {
  it('calcula o total no mock, dá baixa no estoque e lista o mais novo antes', async () => {
    await enviar('/clientes', cliente)
    const resposta = await pedir([1, 2, 'bacon-extra'], [12, 1])
    expect(resposta.status).toBe(201)
    // 2 × (34,90 + 6,00) + 7,90
    expect(await resposta.json()).toMatchObject({ numero: 'BP-0001', total: 89.7 })
    expect(await buscar<Produto>('/produtos/1')).toMatchObject({ estoque: 23 })

    await pedir([12, 1])
    const pedidos = await buscar<Pedido[]>('/pedidos')
    expect(pedidos.map((p) => p.numero)).toEqual(['BP-0002', 'BP-0001'])
  })

  it.each([
    ['indisponível', 5, 1, 'PRODUTO_INDISPONIVEL'],
    ['esgotado', 16, 1, 'ESTOQUE_INSUFICIENTE'],
    ['acima do estoque', 11, 3, 'ESTOQUE_INSUFICIENTE'],
  ])('responde 409 para produto %s', async (_caso, produtoId, quantidade, codigo) => {
    await enviar('/clientes', cliente)
    const resposta = await pedir([produtoId, quantidade])
    expect(resposta.status).toBe(409)
    expect(await resposta.json()).toMatchObject({ codigo, produtoId })
  })

  it('soma linhas repetidas e não baixa nada quando o pedido falha', async () => {
    await enviar('/clientes', cliente)
    expect((await pedir([1, 1], [11, 2], [11, 1])).status).toBe(409)
    expect(await buscar<Produto>('/produtos/1')).toMatchObject({ estoque: 25 })
    expect(await buscar<Pedido[]>('/pedidos')).toEqual([])
  })

  it('responde 422 para quantidade inválida', async () => {
    await enviar('/clientes', cliente)
    expect((await pedir([1, 0])).status).toBe(422)
    expect((await pedir([1, 1.5])).status).toBe(422)
  })
})

describe('simulação de falhas', () => {
  it('responde 500 ou derruba a rede quando pedido', async () => {
    localStorage.setItem(CHAVE_SIMULACAO, 'erro-500')
    expect((await fetch(`${URL_API}/produtos`)).status).toBe(500)

    localStorage.setItem(CHAVE_SIMULACAO, 'rede')
    await expect(fetch(`${URL_API}/produtos`)).rejects.toThrow(TypeError)
  })
})
