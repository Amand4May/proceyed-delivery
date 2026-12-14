import { Heart, SearchX, Search } from 'lucide-react'
import { useState } from 'react'
import BarraCarrinho from '@/components/carrinho/BarraCarrinho'
import ResumoLateral from '@/components/carrinho/ResumoLateral'
import ProdutoCard from '@/components/produto/ProdutoCard'
import { EstadoErro, EstadoVazio } from '@/components/ui/Aviso'
import Botao from '@/components/ui/Botao'
import { Carregando } from '@/components/ui/Skeleton'
import { useFavoritos } from '@/context/favoritosContext'
import { useProdutos } from '@/hooks/useProdutos'
import type { CategoriaId, Produto } from '@/types'
import { categorias, esgotado, filtrarProdutos } from '@/utils/produtos'
import pagina from './pagina.module.css'
import styles from './Cardapio.module.css'

function Grade({ produtos }: { produtos: Produto[] }) {
  return (
    <ul className={styles.grade}>
      {produtos.map((produto) => (
        <li key={produto.id}>
          <ProdutoCard produto={produto} />
        </li>
      ))}
    </ul>
  )
}

/*
 * Tela inicial: busca, chips de categoria, "Mais pedidos" e a grade de produtos.
 * Os filtros não chamam a API de novo: filtram a lista que já chegou.
 */
export default function Cardapio() {
  const { estado, tentarDeNovo } = useProdutos()
  const [busca, setBusca] = useState('')
  const [categoria, setCategoria] = useState<CategoriaId | null>(null)
  // Chip "Favoritos": funciona junto com a categoria e a busca.
  const [soFavoritos, setSoFavoritos] = useState(false)
  const favoritos = useFavoritos()

  const filtrando = busca.trim() !== '' || categoria !== null || soFavoritos

  function limparFiltros() {
    setBusca('')
    setCategoria(null)
    setSoFavoritos(false)
  }

  // Decide o que mostrar abaixo dos filtros conforme o estado da busca.
  function conteudo() {
    if (estado.status === 'carregando')
      return <Carregando className={styles.grade} altura="140px" />
    if (estado.status === 'erro')
      return <EstadoErro mensagem={estado.mensagem} onTentar={tentarDeNovo} />

    const produtos = estado.dados
    const encontrados = filtrarProdutos(produtos, busca, categoria).filter(
      (p) => !soFavoritos || favoritos.ehFavorito(p.id),
    )
    const maisPedidos = produtos.filter((p) => p.maisPedido && !esgotado(p))

    // Nenhum favorito ainda: explica como favoritar, em vez do "Nada por aqui".
    if (soFavoritos && favoritos.ids.length === 0)
      return (
        <EstadoVazio
          icone={Heart}
          titulo="Nenhum favorito ainda"
          texto="Toque no coração de um produto para guardar aqui."
        >
          <Botao variante="secundaria" onClick={limparFiltros}>
            Ver todo o cardápio
          </Botao>
        </EstadoVazio>
      )

    if (encontrados.length === 0)
      return (
        <EstadoVazio
          icone={SearchX}
          titulo="Nada por aqui…"
          texto={
            filtrando ? 'Tente outro nome ou outra categoria.' : 'O cardápio está vazio.'
          }
        >
          {filtrando && (
            <Botao variante="secundaria" onClick={limparFiltros}>
              Limpar filtros
            </Botao>
          )}
        </EstadoVazio>
      )

    return (
      <>
        {!filtrando && maisPedidos.length > 0 && (
          <section aria-labelledby="titulo-mais-pedidos" className={pagina.secao}>
            <h2 id="titulo-mais-pedidos">Mais pedidos</h2>
            <Grade produtos={maisPedidos} />
          </section>
        )}
        <section aria-labelledby="titulo-lista" className={pagina.secao}>
          <h2 id="titulo-lista">
            {categoria
              ? categorias.find((c) => c.id === categoria)?.nome
              : soFavoritos
                ? 'Favoritos'
                : 'Cardápio'}
          </h2>
          <p className={styles.contagem} aria-live="polite">
            {encontrados.length} {encontrados.length === 1 ? 'produto' : 'produtos'}
          </p>
          <Grade produtos={encontrados} />
        </section>
      </>
    )
  }

  return (
    <div className={styles.layout}>
      <div>
        <h1>Bateu a fome?</h1>
        <p className={pagina.subtitulo}>Burgers feitos na brasa, do nosso jeito.</p>

        <div role="search" className={styles.busca}>
          <label htmlFor="busca" className="visualmente-oculto">
            Buscar no cardápio
          </label>
          <Search aria-hidden="true" size={20} />
          <input
            id="busca"
            type="search"
            className={styles.campoBusca}
            placeholder="Buscar burger, fritas, bebida…"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            autoComplete="off"
          />
        </div>

        <ul className={styles.chips} aria-label="Categorias">
          <li>
            <button
              type="button"
              className={styles.chip}
              aria-pressed={categoria === null && !soFavoritos}
              onClick={() => {
                setCategoria(null)
                setSoFavoritos(false)
              }}
            >
              Todos
            </button>
          </li>
          <li>
            <button
              type="button"
              className={styles.chip}
              aria-pressed={soFavoritos}
              onClick={() => setSoFavoritos(!soFavoritos)}
            >
              <Heart
                aria-hidden="true"
                size={16}
                fill={soFavoritos ? 'currentColor' : 'none'}
              />
              Favoritos
              {favoritos.ids.length > 0 && ` (${favoritos.ids.length})`}
            </button>
          </li>
          {categorias.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className={styles.chip}
                aria-pressed={categoria === c.id}
                onClick={() => setCategoria(categoria === c.id ? null : c.id)}
              >
                {c.nome}
              </button>
            </li>
          ))}
        </ul>

        {conteudo()}
      </div>

      <ResumoLateral />
      <BarraCarrinho />
    </div>
  )
}
