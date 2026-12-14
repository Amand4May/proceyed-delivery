/*
 * Endpoints falsos do contrato (seção 7 do desafio).
 * O "*" no começo aceita qualquer origem, então funciona com qualquer VITE_API_URL.
 *
 * Para testar as telas de erro, rode no console do navegador:
 *   localStorage.setItem('burger-dos-dev:simular', 'erro-500')  // API responde 500
 *   localStorage.setItem('burger-dos-dev:simular', 'rede')      // falha de rede
 *   localStorage.removeItem('burger-dos-dev:simular')           // volta ao normal
 */
import { delay, http, HttpResponse } from 'msw'
import type { Cliente, RespostaErroApi } from '@/types'
import { lerBanco, proximoId, salvarBanco } from './db'
import { criarPedido, validarDadosCliente } from './regras'

export const CHAVE_SIMULACAO = 'burger-dos-dev:simular'

/** Atraso para o estado de loading aparecer. Zero nos testes. */
const ATRASO_MS = import.meta.env.MODE === 'test' ? 0 : 600

const ROTAS_DA_API = /\/api\/(clientes|produtos|pedidos)(\/[^/?]+)?(\?.*)?$/

function responderErro(status: number, erro: RespostaErroApi) {
  return HttpResponse.json(erro, { status })
}

function naoEncontrado(oQue: string) {
  return responderErro(404, {
    codigo: 'NAO_ENCONTRADO',
    mensagem: `${oQue} não encontrado.`,
  })
}

async function lerCorpo(request: Request): Promise<unknown> {
  try {
    return await request.json()
  } catch {
    return null // A validação responde 422.
  }
}

export const handlers = [
  // Vale para todas as rotas. Sem retorno, o MSW segue para o próximo handler.
  http.all(ROTAS_DA_API, async () => {
    await delay(ATRASO_MS)

    const simulacao = localStorage.getItem(CHAVE_SIMULACAO)
    if (simulacao === 'rede') return HttpResponse.error()
    if (simulacao === 'erro-500')
      return responderErro(500, {
        codigo: 'ERRO_INTERNO',
        mensagem: 'Erro interno simulado.',
      })
  }),

  // ---------- Produtos ----------
  http.get('*/api/produtos', () => HttpResponse.json(lerBanco().produtos)),

  http.get('*/api/produtos/:id', ({ params }) => {
    const produto = lerBanco().produtos.find((p) => p.id === Number(params.id))
    return produto ? HttpResponse.json(produto) : naoEncontrado('Produto')
  }),

  // ---------- Clientes ----------
  http.get('*/api/clientes', () => HttpResponse.json(lerBanco().clientes)),

  http.get('*/api/clientes/:id', ({ params }) => {
    const cliente = lerBanco().clientes.find((c) => c.id === Number(params.id))
    return cliente ? HttpResponse.json(cliente) : naoEncontrado('Cliente')
  }),

  http.post('*/api/clientes', async ({ request }) => {
    const resultado = validarDadosCliente(await lerCorpo(request))
    if (!resultado.ok) return responderErro(resultado.status, resultado.erro)

    const banco = lerBanco()
    const cliente: Cliente = { id: proximoId(banco.clientes), ...resultado.dados }
    banco.clientes.push(cliente)
    salvarBanco(banco)
    return HttpResponse.json(cliente, { status: 201 })
  }),

  http.put('*/api/clientes/:id', async ({ params, request }) => {
    const corpo = await lerCorpo(request)
    const banco = lerBanco()
    const indice = banco.clientes.findIndex((c) => c.id === Number(params.id))
    if (indice === -1) return naoEncontrado('Cliente')

    const resultado = validarDadosCliente(corpo)
    if (!resultado.ok) return responderErro(resultado.status, resultado.erro)

    const cliente: Cliente = { id: banco.clientes[indice].id, ...resultado.dados }
    banco.clientes[indice] = cliente
    salvarBanco(banco)
    return HttpResponse.json(cliente)
  }),

  // ---------- Pedidos ----------
  // Do mais novo para o mais antigo.
  http.get('*/api/pedidos', () => HttpResponse.json(lerBanco().pedidos.toReversed())),

  http.get('*/api/pedidos/:id', ({ params }) => {
    const pedido = lerBanco().pedidos.find((p) => p.id === Number(params.id))
    return pedido ? HttpResponse.json(pedido) : naoEncontrado('Pedido')
  }),

  http.post('*/api/pedidos', async ({ request }) => {
    const corpo = await lerCorpo(request)
    // Lê o banco depois do corpo, sem nenhum await até salvar:
    // assim dois pedidos ao mesmo tempo não passam do estoque.
    const banco = lerBanco()
    const resultado = criarPedido(banco, corpo)
    if (!resultado.ok) return responderErro(resultado.status, resultado.erro)

    salvarBanco(banco)
    return HttpResponse.json(resultado.dados, { status: 201 })
  }),
]
