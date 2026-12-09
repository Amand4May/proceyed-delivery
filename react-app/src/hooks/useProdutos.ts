import { listarProdutos } from '@/api/produtosService'
import { useDados } from './useDados'

export function useProdutos() {
  return useDados(listarProdutos)
}
