import type { CategoriaId, Produto } from '@/types'

export const categorias: { id: CategoriaId; nome: string }[] = [
  { id: 'burgers', nome: 'Burgers' },
  { id: 'combos', nome: 'Combos' },
  { id: 'acompanhamentos', nome: 'Acompanhamentos' },
  { id: 'bebidas', nome: 'Bebidas' },
  { id: 'sobremesas', nome: 'Sobremesas' },
]

export function esgotado(produto: Produto) {
  return !produto.disponivel || produto.estoque <= 0
}

/** Tira acentos e maiúsculas, para "classico" encontrar "Clássico". */
function normalizar(texto: string) {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}

export function filtrarProdutos(
  produtos: Produto[],
  busca: string,
  categoria: CategoriaId | null,
) {
  return produtos.filter(
    (p) =>
      (!categoria || p.categoria === categoria) &&
      normalizar(p.nome).includes(normalizar(busca)),
  )
}
