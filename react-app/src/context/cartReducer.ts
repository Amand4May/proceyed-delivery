/*
 * Regras do carrinho.
 *
 * Um "reducer" é uma função pura: recebe o estado atual e uma ação
 * ("adicionar", "remover"…) e devolve o estado novo. Não chama API,
 * não mexe na tela, não altera o que recebeu. Por isso é fácil de testar.
 *
 * Quem usa: o CarrinhoProvider, com useReducer(cartReducer, ...).
 * As telas disparam ações com dispatch({ tipo: 'adicionar', ... }).
 */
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

/** Tudo o que pode acontecer com o carrinho. O TypeScript obriga cada ação a ter os campos certos. */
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

/** RN-001: quantidade precisa ser um número inteiro maior que zero. */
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
      // RN-002: produto indisponível ou quantidade inválida → nada muda.
      if (!produto.disponivel || !quantidadeValida(quantidade)) return itens

      // Quanto ainda cabe no estoque, descontando o que já está no carrinho.
      const livre = produto.estoque - quantidadeDoProduto(itens, produto.id)
      if (livre <= 0) return itens
      const aAdicionar = Math.min(quantidade, livre)

      // A chave junta produto + adicionais + observação.
      // Mesma chave = mesma linha (soma a quantidade); chave diferente = linha nova.
      const ids = adicionais.map((a) => a.id).sort()
      const chave = `${produto.id}|${ids.join(',')}|${observacao.trim()}`

      // Já existe essa linha: cria um array novo com a quantidade somada (map não altera o original).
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

      // Linha nova: copia os itens antigos (...itens) e acrescenta o novo no fim.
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
        // Nunca passa do estoque nem fica abaixo de 1.
        const maximo = Math.max(1, maximoDaLinha(itens, item))
        return { ...item, quantidade: Math.min(acao.quantidade, maximo) }
      })
    }

    // filter devolve um array novo sem o item.
    case 'remover':
      return itens.filter((item) => item.chave !== acao.chave)

    case 'limpar':
      return []
  }
}
