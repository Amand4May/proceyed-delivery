import type { NovoPedido, Pedido } from '@/types'
import { request } from './apiClient'

export function listarPedidos(signal?: AbortSignal) {
  return request<Pedido[]>('/api/pedidos', { signal })
}

export function buscarPedido(id: number, signal?: AbortSignal) {
  return request<Pedido>(`/api/pedidos/${id}`, { signal })
}

export function criarPedido(pedido: NovoPedido) {
  return request<Pedido>('/api/pedidos', { method: 'POST', body: pedido })
}
