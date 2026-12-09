import { listarPedidos } from '@/api/pedidosService'
import { useDados } from './useDados'

export function usePedidos() {
  return useDados(listarPedidos)
}
