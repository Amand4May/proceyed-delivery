import { Heart, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { useCarrinho } from '@/context/carrinhoContext'
import { quantidadeDoProduto } from '@/context/cartReducer'
import { useFavoritos } from '@/context/favoritosContext'
import { useAviso } from '@/components/ui/avisoContext'
import FotoProduto from '@/components/ui/FotoProduto'
import Selo from '@/components/ui/Selo'
import type { Produto } from '@/types'
import { formatarMoeda } from '@/utils/dinheiro'
import { esgotado } from '@/utils/produtos'
import styles from './ProdutoCard.module.css'

export default function ProdutoCard({ produto }: { produto: Produto }) {
  const { itens, dispatch } = useCarrinho()
  const avisar = useAviso()
  const { ehFavorito, alternar } = useFavoritos()
  const favorito = ehFavorito(produto.id)
  const semEstoque = esgotado(produto)
  const noLimite = quantidadeDoProduto(itens, produto.id) >= produto.estoque

  function adicionar() {
    dispatch({ tipo: 'adicionar', produto, quantidade: 1 })
    avisar(`${produto.nome} foi pro carrinho`)
  }

  function favoritar() {
    alternar(produto.id)
    avisar(
      favorito ? `${produto.nome} saiu dos favoritos` : `${produto.nome} nos favoritos`,
    )
  }

  return (
    <article className={`${styles.card} ${semEstoque ? styles.esgotado : ''}`}>
      <FotoProduto src={produto.imagem} alt="" className={styles.foto} />

      {/* aria-pressed: o leitor de tela anuncia "Favoritar, botão, pressionado". */}
      <button
        type="button"
        className={styles.favorito}
        onClick={favoritar}
        aria-pressed={favorito}
        aria-label={`Favoritar ${produto.nome}`}
      >
        <Heart aria-hidden="true" size={20} fill={favorito ? 'currentColor' : 'none'} />
      </button>

      <div className={styles.corpo}>
        <div className={styles.selos}>
          {semEstoque && <Selo tipo="esgotado">Esgotado</Selo>}
          {produto.maisPedido && !semEstoque && <Selo tipo="destaque">Mais pedido</Selo>}
        </div>
        <h3 className={styles.nome}>
          <Link to={`/produto/${produto.id}`} className={styles.link}>
            {produto.nome}
          </Link>
        </h3>
        <p className={styles.descricao}>{produto.descricao}</p>

        <div className={styles.rodape}>
          <span className={styles.preco}>{formatarMoeda(produto.preco)}</span>
          <button
            type="button"
            className={styles.adicionar}
            onClick={adicionar}
            disabled={semEstoque || noLimite}
            aria-label={
              semEstoque
                ? `${produto.nome} esgotado`
                : noLimite
                  ? `${produto.nome}: limite do estoque no carrinho`
                  : `Adicionar ${produto.nome} ao carrinho`
            }
          >
            <Plus aria-hidden="true" size={22} />
          </button>
        </div>
      </div>
    </article>
  )
}
