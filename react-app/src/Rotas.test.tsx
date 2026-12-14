import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { setupServer } from 'msw/node'
import { MemoryRouter } from 'react-router'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { handlers } from './mocks/handlers'
import Provedores from './Provedores'
import Rotas from './Rotas'

const server = setupServer(...handlers)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => localStorage.clear())
afterAll(() => server.close())

// O jsdom não implementa rolagem.
vi.stubGlobal('scrollTo', vi.fn())

function abrir(caminho: string) {
  render(
    <MemoryRouter initialEntries={[caminho]}>
      <Provedores>
        <Rotas />
      </Provedores>
    </MemoryRouter>,
  )
}

describe('rotas', () => {
  it('mostra 404 para endereço desconhecido', () => {
    abrir('/nao-existe')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Nada por aqui…' }),
    ).toBeVisible()
  })

  it('mostra o histórico vazio', async () => {
    abrir('/pedidos')
    expect(await screen.findByText('Nenhum pedido ainda')).toBeVisible()
  })
})

describe('cardápio', () => {
  it('busca sem acento e mostra "Limpar filtros" quando não acha nada', async () => {
    const user = userEvent.setup()
    abrir('/')
    const busca = await screen.findByRole('searchbox', { name: 'Buscar no cardápio' })

    // "classico" sem acento acha "Clássico da Brasa" e "Combo Clássico".
    await user.type(busca, 'classico')
    expect(await screen.findByText('2 produtos')).toBeVisible()

    await user.clear(busca)
    await user.type(busca, 'pizza')
    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    expect(busca).toHaveValue('')
  })

  it('favorita um produto e filtra pelos favoritos', async () => {
    const user = userEvent.setup()
    abrir('/')

    await user.click(screen.getByRole('button', { name: 'Favoritos' }))
    expect(await screen.findByText('Nenhum favorito ainda')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Ver todo o cardápio' }))

    const coracao = screen.getAllByRole('button', { name: 'Favoritar Onion Rings' })[0]
    await user.click(coracao)
    expect(coracao).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'Favoritos (1)' }))
    expect(screen.getByText('1 produto')).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Onion Rings' })).toBeVisible()
  })

  it('não deixa adicionar produto esgotado', async () => {
    abrir('/')
    expect(
      await screen.findByRole('button', { name: 'Churros Recheados esgotado' }),
    ).toBeDisabled()
  })
})

describe('fluxo de compra', () => {
  it('do cardápio ao comprovante', async () => {
    const user = userEvent.setup()
    abrir('/')

    await user.click(
      await screen.findByRole('button', { name: 'Adicionar Onion Rings ao carrinho' }),
    )
    await user.click(screen.getByRole('link', { name: /Ver carrinho \(1 item\)/ }))
    await user.click(await screen.findByRole('button', { name: 'Aumentar Onion Rings' }))
    await user.click(screen.getByRole('link', { name: 'Continuar' }))

    // Envia vazio: os erros aparecem e o foco vai para o primeiro campo.
    await user.click(
      await screen.findByRole('button', { name: 'Continuar para revisão' }),
    )
    const nome = screen.getByLabelText('Nome completo')
    expect(nome).toHaveAttribute('aria-invalid', 'true')
    expect(nome).toHaveFocus()

    await user.type(nome, 'Maria Silva')
    await user.type(screen.getByLabelText('Telefone com DDD'), '11988887777')
    await user.type(screen.getByLabelText('E-mail'), 'maria@exemplo.com')
    await user.type(screen.getByLabelText('CEP'), '01000000')
    await user.type(screen.getByLabelText('Rua'), 'Rua das Flores')
    await user.type(screen.getByLabelText('Número'), '10')
    await user.type(screen.getByLabelText('Bairro'), 'Centro')
    await user.type(screen.getByLabelText('Cidade'), 'São Paulo')
    await user.click(screen.getByRole('button', { name: 'Continuar para revisão' }))

    await user.click(
      await screen.findByRole('button', { name: /Confirmar pedido • R\$\s43,80/ }),
    )

    expect(await screen.findByText('Seu pedido foi pra chapa!')).toBeVisible()
    const comanda = screen.getByRole('article', { name: 'Comanda do pedido BP-0001' })
    expect(within(comanda).getByText('2× Onion Rings')).toBeVisible()
    // RN-005: o carrinho foi esvaziado depois da confirmação.
    expect(screen.getByRole('link', { name: 'Carrinho' })).toBeVisible()
  })
})
