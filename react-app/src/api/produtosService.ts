import type { Produto } from '@/types'
import { request } from './apiClient'

export function listarProdutos(signal?: AbortSignal) {
  return request<Produto[]>('/api/produtos', { signal })
}

export function buscarProduto(id: number, signal?: AbortSignal) {
  return request<Produto>(`/api/produtos/${id}`, { signal })
}
