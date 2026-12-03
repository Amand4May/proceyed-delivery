// Único lugar do app que chama fetch. Todo problema vira um ApiError.
import type { RespostaErroApi } from '@/types'

const URL_BASE = import.meta.env.VITE_API_URL ?? ''

export class ApiError extends Error {
  /** Status HTTP. 0 quando não houve resposta (falha de rede). */
  status: number
  /** Corpo de erro da API (codigo, produtoId, campos), quando veio. */
  detalhes?: RespostaErroApi

  constructor(status: number, mensagem: string, detalhes?: RespostaErroApi) {
    super(mensagem)
    this.name = 'ApiError'
    this.status = status
    this.detalhes = detalhes
  }
}

interface Opcoes {
  method?: 'GET' | 'POST' | 'PUT'
  body?: unknown
  signal?: AbortSignal
}

export async function request<T>(
  caminho: string,
  { method = 'GET', body, signal }: Opcoes = {},
): Promise<T> {
  let resposta: Response
  try {
    resposta = await fetch(`${URL_BASE}${caminho}`, {
      method,
      signal,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch (erro) {
    // Cancelamento não é falha: repassa o erro original.
    if (signal?.aborted) throw erro
    throw new ApiError(0, 'Sem conexão. Confira sua internet e tente de novo.')
  }

  // Se o corpo não for JSON (ex.: página de erro em HTML), fica null.
  const dados: unknown = await resposta.json().catch(() => null)
  signal?.throwIfAborted()

  // O fetch não rejeita em 404 ou 500: é preciso conferir.
  if (!resposta.ok) {
    const detalhes = dados as RespostaErroApi | null
    throw new ApiError(
      resposta.status,
      detalhes?.mensagem ?? 'Algo deu errado. Tente de novo.',
      detalhes ?? undefined,
    )
  }

  if (dados === null) {
    throw new ApiError(resposta.status, 'O servidor mandou uma resposta inválida.')
  }

  return dados as T
}
