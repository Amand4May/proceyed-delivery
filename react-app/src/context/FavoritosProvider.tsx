import type { ReactNode } from 'react'
import { useEstadoSalvo } from '@/hooks/useEstadoSalvo'
import { FavoritosContext } from './favoritosContext'

/*
 * Favoritos (RF-12): uma lista de ids salva no navegador.
 * Fica num Context porque o card (coração) e o cardápio (chip "Favoritos")
 * precisam ver a mesma lista ao mesmo tempo.
 */
export default function FavoritosProvider({ children }: { children: ReactNode }) {
  const [ids, salvar] = useEstadoSalvo<number[]>('burger-dos-dev:favoritos', [])

  const ehFavorito = (id: number) => ids.includes(id)

  // Sempre um array novo (filter ou spread), nunca push: o React precisa ver a mudança.
  const alternar = (id: number) =>
    salvar(ehFavorito(id) ? ids.filter((x) => x !== id) : [...ids, id])

  return (
    <FavoritosContext value={{ ids, ehFavorito, alternar }}>{children}</FavoritosContext>
  )
}
