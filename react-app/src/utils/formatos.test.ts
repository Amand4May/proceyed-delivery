import { describe, expect, it } from 'vitest'
import { formatarCep, formatarTelefone } from './formatos'

describe('formatos', () => {
  it('formata CEP', () => {
    expect(formatarCep('10744232')).toBe('10744-232')
    expect(formatarCep('10744-232')).toBe('10744-232')
  })

  it('formata celular e fixo', () => {
    expect(formatarTelefone('15996289226')).toBe('(15) 99628-9226')
    expect(formatarTelefone('1533334444')).toBe('(15) 3333-4444')
  })
})
