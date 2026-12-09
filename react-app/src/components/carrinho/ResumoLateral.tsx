import { Link } from 'react-router'
import { classeBotao } from '@/components/ui/classeBotao'
import { useCarrinho } from '@/context/carrinhoContext'
import { subtotalDoItem } from '@/context/cartReducer'
import { formatarMoeda } from '@/utils/dinheiro'
import styles from './ResumoLateral.module.css'

/** Coluna lateral fixa do cardápio, só no desktop (≥ 1280px). */
export default function ResumoLateral() {
  const { itens, total } = useCarrinho()

  return (
    <aside className={styles.resumo} aria-labelledby="titulo-resumo">
      <h2 id="titulo-resumo" className={styles.titulo}>
        Seu pedido
      </h2>
      {itens.length === 0 ? (
        <p className={styles.vazio}>Seu carrinho está vazio. Escolha algo gostoso!</p>
      ) : (
        <>
          <ul className={styles.lista}>
            {itens.map((item) => (
              <li key={item.chave} className={styles.linha}>
                <span>
                  {item.quantidade}× {item.nome}
                </span>
                <span>{formatarMoeda(subtotalDoItem(item))}</span>
              </li>
            ))}
          </ul>
          <p className={styles.total}>
            <span>Total</span>
            <span>{formatarMoeda(total)}</span>
          </p>
          <Link to="/carrinho" className={classeBotao('primaria', true)}>
            Ver carrinho
          </Link>
        </>
      )}
    </aside>
  )
}
