/*
 * Regras que a API real aplicaria. O mock não confia no front-end:
 * valida os dados, confere o estoque e calcula os preços por conta própria.
 */
import type {
  Adicional,
  DadosCliente,
  ItemPedido,
  NovoPedido,
  Pedido,
  RespostaErroApi,
} from '@/types'
import { arredondarCentavos } from '@/utils/dinheiro'
import { type Banco, proximoId } from './db'

export type Resultado<T> =
  { ok: true; dados: T } | { ok: false; status: number; erro: RespostaErroApi }

function falha(status: number, erro: RespostaErroApi) {
  return { ok: false as const, status, erro }
}

function erroValidacao(campos: Record<string, string>) {
  return falha(422, {
    codigo: 'VALIDACAO',
    mensagem: 'Confira os dados enviados.',
    campos,
  })
}

// O corpo da requisição pode ser qualquer coisa, então nada é assumido sobre ele.
function objeto(valor: unknown): Record<string, unknown> {
  return typeof valor === 'object' && valor !== null
    ? (valor as Record<string, unknown>)
    : {}
}

function texto(valor: unknown): string {
  return typeof valor === 'string' ? valor.trim() : ''
}

function digitos(valor: string): string {
  return valor.replace(/\D/g, '')
}

export function validarDadosCliente(corpo: unknown): Resultado<DadosCliente> {
  const entrada = objeto(corpo)
  const endereco = objeto(entrada.endereco)
  const complemento = texto(endereco.complemento)

  const dados: DadosCliente = {
    nome: texto(entrada.nome),
    telefone: texto(entrada.telefone),
    email: texto(entrada.email),
    endereco: {
      rua: texto(endereco.rua),
      numero: texto(endereco.numero),
      ...(complemento && { complemento }),
      bairro: texto(endereco.bairro),
      cidade: texto(endereco.cidade),
      cep: texto(endereco.cep),
    },
  }

  const campos: Record<string, string> = {}
  if (dados.nome.length < 3) campos.nome = 'Informe o nome completo.'
  if (![10, 11].includes(digitos(dados.telefone).length))
    campos.telefone = 'Informe o telefone com DDD.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email))
    campos.email = 'Informe um e-mail válido.'
  if (!dados.endereco.rua) campos['endereco.rua'] = 'Informe a rua.'
  if (!dados.endereco.numero) campos['endereco.numero'] = 'Informe o número.'
  if (!dados.endereco.bairro) campos['endereco.bairro'] = 'Informe o bairro.'
  if (!dados.endereco.cidade) campos['endereco.cidade'] = 'Informe a cidade.'
  if (digitos(dados.endereco.cep).length !== 8)
    campos['endereco.cep'] = 'Informe o CEP com 8 dígitos.'

  return Object.keys(campos).length > 0 ? erroValidacao(campos) : { ok: true, dados }
}

/**
 * Cria o pedido e dá baixa no estoque do banco recebido.
 * Só altera o banco se todos os itens passarem: ou entra o pedido inteiro, ou nada.
 */
export function criarPedido(banco: Banco, corpo: unknown): Resultado<Pedido> {
  const entrada = objeto(corpo)

  const cliente = banco.clientes.find((c) => c.id === entrada.clienteId)
  if (!cliente) return erroValidacao({ clienteId: 'Cliente não encontrado.' })

  if (!Array.isArray(entrada.itens) || entrada.itens.length === 0)
    return erroValidacao({ itens: 'O pedido precisa de pelo menos um item.' })

  // 1) Formato de cada item (422).
  const itens: ItemPedido[] = []
  for (const [indice, valor] of (entrada.itens as unknown[]).entries()) {
    const item = objeto(valor) as Partial<NovoPedido['itens'][number]>
    const produto = banco.produtos.find((p) => p.id === item.produtoId)
    if (!produto)
      return erroValidacao({ [`itens.${indice}.produtoId`]: 'Produto não encontrado.' })

    const { quantidade } = item
    if (typeof quantidade !== 'number' || !Number.isInteger(quantidade) || quantidade < 1)
      return erroValidacao({
        [`itens.${indice}.quantidade`]:
          'A quantidade deve ser um inteiro maior que zero.',
      })

    const ids = Array.isArray(item.adicionaisIds) ? [...new Set(item.adicionaisIds)] : []
    const adicionais: Adicional[] = []
    for (const id of ids) {
      const adicional = produto.adicionais.find((a) => a.id === id)
      if (!adicional)
        return erroValidacao({
          [`itens.${indice}.adicionaisIds`]: 'Adicional não disponível para o produto.',
        })
      adicionais.push({ ...adicional })
    }

    const observacao = texto(item.observacao)
    const precoAdicionais = adicionais.reduce((soma, a) => soma + a.preco, 0)
    itens.push({
      produtoId: produto.id,
      nomeProduto: produto.nome,
      quantidade,
      precoUnitario: produto.preco,
      adicionais,
      ...(observacao && { observacao }),
      subtotal: arredondarCentavos(quantidade * (produto.preco + precoAdicionais)),
    })
  }

  // 2) Disponibilidade e estoque (409). O mesmo produto pode vir em mais de uma
  //    linha (com adicionais diferentes), então as quantidades são somadas.
  const pedidas = new Map<number, number>()
  for (const item of itens)
    pedidas.set(item.produtoId, (pedidas.get(item.produtoId) ?? 0) + item.quantidade)

  for (const [produtoId, quantidade] of pedidas) {
    const produto = banco.produtos.find((p) => p.id === produtoId)!
    if (!produto.disponivel)
      return falha(409, {
        codigo: 'PRODUTO_INDISPONIVEL',
        mensagem: `${produto.nome} não está disponível agora.`,
        produtoId,
      })
    if (quantidade > produto.estoque)
      return falha(409, {
        codigo: 'ESTOQUE_INSUFICIENTE',
        mensagem:
          produto.estoque === 0
            ? `${produto.nome} esgotou.`
            : `Estoque insuficiente de ${produto.nome}. Disponível: ${produto.estoque}.`,
        produtoId,
      })
  }

  for (const [produtoId, quantidade] of pedidas)
    banco.produtos.find((p) => p.id === produtoId)!.estoque -= quantidade

  const id = proximoId(banco.pedidos)
  const pedido: Pedido = {
    id,
    numero: `BP-${String(id).padStart(4, '0')}`,
    criadoEm: new Date().toISOString(),
    status: 'RECEBIDO',
    cliente: { id: cliente.id, nome: cliente.nome, telefone: cliente.telefone },
    enderecoEntrega: { ...cliente.endereco },
    itens,
    total: arredondarCentavos(itens.reduce((soma, item) => soma + item.subtotal, 0)),
  }
  banco.pedidos.push(pedido)

  return { ok: true, dados: pedido }
}
