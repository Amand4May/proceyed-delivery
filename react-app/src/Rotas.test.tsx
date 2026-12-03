import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import Rotas from './Rotas'

// O jsdom não implementa rolagem.
vi.stubGlobal('scrollTo', vi.fn())

function abrir(caminho: string) {
  render(
    <MemoryRouter initialEntries={[caminho]}>
      <Rotas />
    </MemoryRouter>,
  )
}

describe('rotas', () => {
  it.each([
    ['/', 'Bateu a fome?'],
    ['/produto/1', 'Detalhe do produto'],
    ['/carrinho', 'Seu carrinho'],
    ['/identificacao', 'Quem vai receber?'],
    ['/checkout', 'Revise seu pedido'],
    ['/pedidos', 'Seus pedidos'],
    ['/pedidos/1', 'Comprovante'],
    ['/nao-existe', 'Nada por aqui…'],
  ])('%s mostra "%s"', (caminho, titulo) => {
    abrir(caminho)
    expect(screen.getByRole('heading', { level: 1, name: titulo })).toBeInTheDocument()
  })

  it('marca a página atual na navegação', () => {
    abrir('/pedidos')
    expect(screen.getByRole('link', { name: 'Pedidos' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })
})
