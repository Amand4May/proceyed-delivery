import { ShoppingBag } from 'lucide-react'
import { Link } from 'react-router'
import { useCarrinho } from '@/context/carrinhoContext'
import { formatarMoeda } from '@/utils/dinheiro'
import styles from './BarraCarrinho.module.css'

export default function BarraCarrinho() {
  const { quantidadeTotal, total } = useCarrinho()
  if (quantidadeTotal === 0) return null

  return (
    <Link to="/carrinho" className={styles.barra}>
      <span className={styles.qtd}>
        <ShoppingBag aria-hidden="true" size={22} />
        Ver carrinho ({quantidadeTotal} {quantidadeTotal === 1 ? 'item' : 'itens'})
      </span>
      <span className={styles.total}>{formatarMoeda(total)}</span>
    </Link>
  )
}
