import type { ReactNode } from 'react'
import AvisoProvider from './components/ui/AvisoProvider'
import CarrinhoProvider from './context/CarrinhoProvider'

/** Estados compartilhados por todas as telas. Usado no App e nos testes. */
export default function Provedores({ children }: { children: ReactNode }) {
  return (
    <CarrinhoProvider>
      <AvisoProvider>{children}</AvisoProvider>
    </CarrinhoProvider>
  )
}
