import { useState } from 'react'

/** Lê um valor do localStorage. Se não existir ou estiver corrompido, usa o padrão. */
export function lerSalvo<T>(chave: string, padrao: T): T {
  try {
    return (JSON.parse(localStorage.getItem(chave) ?? 'null') as T | null) ?? padrao
  } catch {
    return padrao
  }
}

export function useEstadoSalvo<T>(chave: string, padrao: T) {
  const [valor, setValor] = useState(() => lerSalvo(chave, padrao))

  function salvar(novo: T) {
    localStorage.setItem(chave, JSON.stringify(novo))
    setValor(novo)
  }

  return [valor, salvar] as const
}
