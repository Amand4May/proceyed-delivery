import { useEffect, useReducer, type ReactNode } from 'react'
import { lerSalvo } from '@/hooks/useEstadoSalvo'
import { CarrinhoContext } from './carrinhoContext'
import { cartReducer, totalDoCarrinho, type ItemCarrinho } from './cartReducer'

const CHAVE = 'burger-dos-dev:carrinho'

/*
 * Deixa o carrinho disponível para todas as telas (Context),
 * sem precisar passar props de componente em componente.
 * As telas leem com useCarrinho().
 */
export default function CarrinhoProvider({ children }: { children: ReactNode }) {
  // useReducer: o estado é a lista de itens e quem decide as mudanças é o cartReducer.
  // O terceiro argumento carrega o carrinho salvo no navegador só na primeira vez.
  const [itens, dispatch] = useReducer(cartReducer, [], () =>
    lerSalvo<ItemCarrinho[]>(CHAVE, []),
  )

  // O carrinho sobrevive a um recarregamento da página.
  useEffect(() => {
    localStorage.setItem(CHAVE, JSON.stringify(itens))
  }, [itens])

  // Valores derivados: calculados a cada render a partir dos itens, nunca guardados à parte.
  const quantidadeTotal = itens.reduce((soma, item) => soma + item.quantidade, 0)

  return (
    <CarrinhoContext
      value={{ itens, quantidadeTotal, total: totalDoCarrinho(itens), dispatch }}
    >
      {children}
    </CarrinhoContext>
  )
}
