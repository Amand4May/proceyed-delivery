import { useCallback } from 'react'
import { buscarProduto } from '@/api/produtosService'
import { useDados } from './useDados'

export function useProduto(id: number) {
  // useCallback mantém a mesma função enquanto o id não muda.
  const buscar = useCallback((signal: AbortSignal) => buscarProduto(id, signal), [id])
  return useDados(buscar)
}
