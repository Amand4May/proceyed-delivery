import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { request } from './apiClient'

const server = setupServer()
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

/** Faz a próxima chamada a /api/teste responder com o que for passado. */
function responder(resposta: () => Response) {
  server.use(http.all('*/api/teste', resposta))
}

describe('request', () => {
  it('devolve o JSON quando dá certo', async () => {
    responder(() => HttpResponse.json({ ok: true }))
    await expect(request('/api/teste')).resolves.toEqual({ ok: true })
  })

  it('lança ApiError com o status e o corpo de erro', async () => {
    const corpo = { codigo: 'ESTOQUE_INSUFICIENTE', mensagem: 'Esgotou.', produtoId: 1 }
    responder(() => HttpResponse.json(corpo, { status: 409 }))
    await expect(request('/api/teste')).rejects.toMatchObject({
      status: 409,
      message: 'Esgotou.',
      detalhes: corpo,
    })
  })

  it('não quebra quando o erro não vem em JSON', async () => {
    responder(() => new HttpResponse('<h1>Erro</h1>', { status: 500 }))
    await expect(request('/api/teste')).rejects.toMatchObject({
      name: 'ApiError',
      status: 500,
    })
  })

  it('usa status 0 na falha de rede', async () => {
    responder(() => HttpResponse.error())
    await expect(request('/api/teste')).rejects.toMatchObject({
      name: 'ApiError',
      status: 0,
    })
  })

  it('repassa o cancelamento como AbortError', async () => {
    responder(() => HttpResponse.json({}))
    const controller = new AbortController()
    controller.abort()
    await expect(
      request('/api/teste', { signal: controller.signal }),
    ).rejects.toMatchObject({ name: 'AbortError' })
  })
})
