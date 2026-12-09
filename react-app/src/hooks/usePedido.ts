import { useCallback } from 'react'
import { buscarPedido } from '@/api/pedidosService'
import { useDados } from './useDados'

export function usePedido(id: number) {
  const buscar = useCallback((signal: AbortSignal) => buscarPedido(id, signal), [id])
  return useDados(buscar)
}
