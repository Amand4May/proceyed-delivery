import type { Adicional, Produto } from '@/types'
import { arredondarCentavos } from '@/utils/dinheiro'

export interface ItemCarrinho {
  /** Identifica a linha: mesmo produto com adicionais diferentes são linhas diferentes. */
  chave: string
  produtoId: number
  nome: string
  imagem: string
  precoUnitario: number
  adicionais: Adicional[]
  observacao: string
  quantidade: number
  estoque: number
}

export type AcaoCarrinho =
  | {
      tipo: 'adicionar'
      produto: Produto
      quantidade: number
      adicionais?: Adicional[]
      observacao?: string
    }
  | { tipo: 'alterarQuantidade'; chave: string; quantidade: number }
  | { tipo: 'remover'; chave: string }
  | { tipo: 'limpar' }

function quantidadeValida(quantidade: number) {
  return Number.isInteger(quantidade) && quantidade >= 1
}

/** Quantas unidades de um produto já estão no carrinho, somando todas as linhas. */
export function quantidadeDoProduto(itens: ItemCarrinho[], produtoId: number) {
  return itens
    .filter((item) => item.produtoId === produtoId)
    .reduce((soma, item) => soma + item.quantidade, 0)
}

/** Máximo que uma linha pode ter: o estoque menos o que as outras linhas já usam. */
export function maximoDaLinha(itens: ItemCarrinho[], item: ItemCarrinho) {
  return item.estoque - (quantidadeDoProduto(itens, item.produtoId) - item.quantidade)
}

export function subtotalDoItem(item: ItemCarrinho) {
  const adicionais = item.adicionais.reduce((soma, a) => soma + a.preco, 0)
  return arredondarCentavos(item.quantidade * (item.precoUnitario + adicionais))
}

/** O total não fica guardado no estado: é sempre calculado a partir dos itens. */
export function totalDoCarrinho(itens: ItemCarrinho[]) {
  return arredondarCentavos(itens.reduce((soma, item) => soma + subtotalDoItem(item), 0))
}

// Nunca altera o array recebido: sempre devolve um novo, para o React perceber a mudança.
export function cartReducer(itens: ItemCarrinho[], acao: AcaoCarrinho): ItemCarrinho[] {
  switch (acao.tipo) {
    case 'adicionar': {
      const { produto, quantidade, adicionais = [], observacao = '' } = acao
      if (!produto.disponivel || !quantidadeValida(quantidade)) return itens

      const livre = produto.estoque - quantidadeDoProduto(itens, produto.id)
      if (livre <= 0) return itens
      const aAdicionar = Math.min(quantidade, livre)

      const ids = adicionais.map((a) => a.id).sort()
      const chave = `${produto.id}|${ids.join(',')}|${observacao.trim()}`

      if (itens.some((item) => item.chave === chave)) {
        return itens.map((item) =>
          item.chave === chave
            ? {
                ...item,
                quantidade: item.quantidade + aAdicionar,
                estoque: produto.estoque,
              }
            : item,
        )
      }

      return [
        ...itens,
        {
          chave,
          produtoId: produto.id,
          nome: produto.nome,
          imagem: produto.imagem,
          precoUnitario: produto.preco,
          adicionais,
          observacao: observacao.trim(),
          quantidade: aAdicionar,
          estoque: produto.estoque,
        },
      ]
    }

    case 'alterarQuantidade': {
      if (!quantidadeValida(acao.quantidade)) return itens
      return itens.map((item) => {
        if (item.chave !== acao.chave) return item
        const maximo = Math.max(1, maximoDaLinha(itens, item))
        return { ...item, quantidade: Math.min(acao.quantidade, maximo) }
      })
    }

    case 'remover':
      return itens.filter((item) => item.chave !== acao.chave)

    case 'limpar':
      return []
  }
}
