import { describe, expect, it } from 'vitest'
import { validarCliente } from './validacoes'

const valido = {
  nome: 'Maria Silva',
  telefone: '(11) 98888-7777',
  email: 'maria@exemplo.com',
  endereco: {
    rua: 'Rua das Flores',
    numero: '10',
    bairro: 'Centro',
    cidade: 'São Paulo',
    cep: '01000-000',
  },
}

describe('validarCliente', () => {
  it('aceita um cadastro correto', () => {
    expect(validarCliente(valido)).toEqual({})
  })

  it('aponta cada campo errado', () => {
    const erros = validarCliente({
      ...valido,
      telefone: '123',
      email: 'maria@',
      endereco: { ...valido.endereco, rua: '  ', cep: '1' },
    })
    expect(Object.keys(erros).sort()).toEqual([
      'email',
      'endereco.cep',
      'endereco.rua',
      'telefone',
    ])
  })
})
