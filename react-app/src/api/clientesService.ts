import type { Cliente, DadosCliente } from '@/types'
import { request } from './apiClient'

export function listarClientes(signal?: AbortSignal) {
  return request<Cliente[]>('/api/clientes', { signal })
}

export function criarCliente(dados: DadosCliente) {
  return request<Cliente>('/api/clientes', { method: 'POST', body: dados })
}

export function atualizarCliente(id: number, dados: DadosCliente) {
  return request<Cliente>(`/api/clientes/${id}`, { method: 'PUT', body: dados })
}
