/*
 * Tipos do contrato de dados (seção 7 do desafio).
 * Os mocks do MSW e a API Spring Boot devem devolver exatamente estes formatos.
 *
 * Valores em dinheiro são `number` em reais (ex.: 34.9), como um BigDecimal do Java
 * chega no JSON. Para somar sem erro de ponto flutuante, use os utilitários de `utils/dinheiro`.
 */

// ---------- Produtos ----------

export type CategoriaId =
  'burgers' | 'combos' | 'acompanhamentos' | 'bebidas' | 'sobremesas'

export interface Categoria {
  id: CategoriaId
  nome: string
}

export interface Adicional {
  id: string
  nome: string
  /** 0 para opções sem custo, como "Sem cebola". */
  preco: number
}

export interface Produto {
  id: number
  nome: string
  descricao: string
  preco: number
  categoria: CategoriaId
  /** Caminho a partir de /public, ex.: "/images/produtos/classico-da-brasa.webp". */
  imagem: string
  disponivel: boolean
  /** Quantidade em estoque. Produto com estoque 0 não pode ser pedido (RN-002). */
  estoque: number
  /** Aparece na seção "Mais pedidos" (RF-12). */
  maisPedido: boolean
  adicionais: Adicional[]
}

// ---------- Clientes ----------

export interface Endereco {
  rua: string
  numero: string
  complemento?: string
  bairro: string
  cidade: string
  cep: string
}

export interface Cliente {
  id: number
  nome: string
  telefone: string
  email: string
  endereco: Endereco
}

/** Corpo do POST /api/clientes e do PUT /api/clientes/{id}. */
export type DadosCliente = Omit<Cliente, 'id'>

// ---------- Pedidos ----------

export type StatusPedido = 'RECEBIDO' | 'EM_PREPARO' | 'ENTREGUE' | 'CANCELADO'

/**
 * Item como ficou registrado no pedido.
 * Guarda uma cópia do nome e dos preços no momento da compra (RN-007):
 * se o cardápio mudar depois, o pedido antigo não muda de valor.
 */
export interface ItemPedido {
  produtoId: number
  nomeProduto: string
  quantidade: number
  precoUnitario: number
  adicionais: Adicional[]
  observacao?: string
  /** quantidade × (precoUnitario + soma dos adicionais), calculado pela API. */
  subtotal: number
}

export interface Pedido {
  id: number
  /** Número amigável mostrado ao cliente, ex.: "BP-0042". */
  numero: string
  /** Data e hora em ISO 8601, ex.: "2026-12-03T19:42:00-03:00". */
  criadoEm: string
  status: StatusPedido
  cliente: Pick<Cliente, 'id' | 'nome' | 'telefone'>
  enderecoEntrega: Endereco
  itens: ItemPedido[]
  total: number
}

/**
 * Corpo do POST /api/pedidos.
 * O front envia só ids e quantidades, nunca preços: quem calcula o total
 * e confere o estoque é a API (seção 7: "não confiar apenas no cálculo do front-end").
 */
export interface NovoPedido {
  clienteId: number
  itens: {
    produtoId: number
    quantidade: number
    adicionaisIds: string[]
    observacao?: string
  }[]
}

// ---------- Erros ----------

export type CodigoErroApi =
  | 'VALIDACAO'
  | 'NAO_ENCONTRADO'
  | 'ESTOQUE_INSUFICIENTE'
  | 'PRODUTO_INDISPONIVEL'
  | 'ERRO_INTERNO'

/** Formato do corpo de erro que a API devolve (4xx e 5xx). */
export interface RespostaErroApi {
  codigo: CodigoErroApi
  mensagem: string
  /** Produto que causou o erro de estoque, quando houver. */
  produtoId?: number
  /** Erros por campo, quando codigo = 'VALIDACAO'. */
  campos?: Record<string, string>
}
