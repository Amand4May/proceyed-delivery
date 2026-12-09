import type { DadosCliente } from '@/types'

/** Mensagens por campo. As chaves são as mesmas que a API usa no erro 422. */
export type ErrosCliente = Record<string, string>

const somenteDigitos = (valor: string) => valor.replace(/\D/g, '')

export function validarCliente(dados: DadosCliente): ErrosCliente {
  const erros: ErrosCliente = {}
  const { endereco } = dados

  if (dados.nome.trim().length < 3) erros.nome = 'Escreva seu nome completo.'
  if (![10, 11].includes(somenteDigitos(dados.telefone).length))
    erros.telefone = 'Telefone com DDD, ex.: (11) 98888-7777.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email.trim()))
    erros.email = 'E-mail no formato nome@exemplo.com.'
  if (somenteDigitos(endereco.cep).length !== 8)
    erros['endereco.cep'] = 'O CEP tem 8 números.'
  if (!endereco.rua.trim()) erros['endereco.rua'] = 'Informe a rua.'
  if (!endereco.numero.trim()) erros['endereco.numero'] = 'Informe o número.'
  if (!endereco.bairro.trim()) erros['endereco.bairro'] = 'Informe o bairro.'
  if (!endereco.cidade.trim()) erros['endereco.cidade'] = 'Informe a cidade.'

  return erros
}
