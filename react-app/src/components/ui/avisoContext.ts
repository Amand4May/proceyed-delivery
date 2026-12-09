import { createContext, useContext } from 'react'

export const AvisoContext = createContext<(mensagem: string) => void>(() => {})

/** Mostra uma mensagem curta no rodapé, como "Adicionado ao carrinho". */
export function useAviso() {
  return useContext(AvisoContext)
}
