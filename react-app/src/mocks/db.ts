/*
 * "Banco de dados" falso dos mocks, guardado no localStorage para que
 * clientes, pedidos e estoque continuem lá depois de recarregar a página.
 *
 * Para começar do zero: apague a chave no DevTools (Application → Local Storage).
 * Se mudar o cardapio.json ou o formato do Banco, aumente a versão da chave.
 */
import type { Cliente, Pedido, Produto } from '@/types'
import cardapio from './data/cardapio.json'

export const CHAVE_BANCO = 'burger-dos-dev:mock-db:v1'

export interface Banco {
  produtos: Produto[]
  clientes: Cliente[]
  pedidos: Pedido[]
}

function bancoInicial(): Banco {
  return {
    // Cópia, para a baixa de estoque não alterar o JSON importado.
    produtos: structuredClone(cardapio.produtos) as Produto[],
    clientes: [],
    pedidos: [],
  }
}

export function lerBanco(): Banco {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_BANCO) ?? 'null') as Banco | null
    if (salvo?.produtos && salvo.clientes && salvo.pedidos) return salvo
  } catch {
    // Conteúdo corrompido: recomeça do zero.
  }
  return bancoInicial()
}

export function salvarBanco(banco: Banco): void {
  localStorage.setItem(CHAVE_BANCO, JSON.stringify(banco))
}

export function proximoId(lista: { id: number }[]): number {
  return Math.max(0, ...lista.map((item) => item.id)) + 1
}
