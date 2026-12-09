import { useEffect, useReducer, type ReactNode } from 'react'
import { lerSalvo } from '@/hooks/useEstadoSalvo'
import { CarrinhoContext } from './carrinhoContext'
import { cartReducer, totalDoCarrinho, type ItemCarrinho } from './cartReducer'

const CHAVE = 'brasa-pao:carrinho'

export default function CarrinhoProvider({ children }: { children: ReactNode }) {
  const [itens, dispatch] = useReducer(cartReducer, [], () =>
    lerSalvo<ItemCarrinho[]>(CHAVE, []),
  )

  // O carrinho sobrevive a um recarregamento da página.
  useEffect(() => {
    localStorage.setItem(CHAVE, JSON.stringify(itens))
  }, [itens])

  const quantidadeTotal = itens.reduce((soma, item) => soma + item.quantidade, 0)

  return (
    <CarrinhoContext
      value={{ itens, quantidadeTotal, total: totalDoCarrinho(itens), dispatch }}
    >
      {children}
    </CarrinhoContext>
  )
}
