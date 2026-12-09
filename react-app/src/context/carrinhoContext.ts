import { createContext, useContext, type Dispatch } from 'react'
import type { AcaoCarrinho, ItemCarrinho } from './cartReducer'

export interface ValorCarrinho {
  itens: ItemCarrinho[]
  quantidadeTotal: number
  total: number
  dispatch: Dispatch<AcaoCarrinho>
}

export const CarrinhoContext = createContext<ValorCarrinho | null>(null)

export function useCarrinho() {
  const contexto = useContext(CarrinhoContext)
  if (!contexto) throw new Error('useCarrinho precisa estar dentro do CarrinhoProvider')
  return contexto
}
