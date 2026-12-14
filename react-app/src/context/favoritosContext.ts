import { createContext, useContext } from 'react'

export interface ValorFavoritos {
  /** Ids dos produtos favoritados. */
  ids: number[]
  ehFavorito: (id: number) => boolean
  /** Favorita se não for favorito; desfavorita se já for. */
  alternar: (id: number) => void
}

export const FavoritosContext = createContext<ValorFavoritos | null>(null)

export function useFavoritos() {
  const contexto = useContext(FavoritosContext)
  if (!contexto) throw new Error('useFavoritos precisa estar dentro do FavoritosProvider')
  return contexto
}
