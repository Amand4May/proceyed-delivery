import type { ReactNode } from 'react'
import AvisoProvider from './components/ui/AvisoProvider'
import CarrinhoProvider from './context/CarrinhoProvider'
import FavoritosProvider from './context/FavoritosProvider'

/** Estados compartilhados por todas as telas. Usado no App e nos testes. */
export default function Provedores({ children }: { children: ReactNode }) {
  return (
    <CarrinhoProvider>
      <FavoritosProvider>
        <AvisoProvider>{children}</AvisoProvider>
      </FavoritosProvider>
    </CarrinhoProvider>
  )
}
