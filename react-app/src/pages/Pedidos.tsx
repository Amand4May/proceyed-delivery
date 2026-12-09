import { ReceiptText } from 'lucide-react'
import { Link } from 'react-router'
import { EstadoErro, EstadoVazio } from '@/components/ui/Aviso'
import { classeBotao } from '@/components/ui/classeBotao'
import { Carregando } from '@/components/ui/Skeleton'
import Selo from '@/components/ui/Selo'
import { usePedidos } from '@/hooks/usePedidos'
import { formatarData } from '@/utils/datas'
import { formatarMoeda } from '@/utils/dinheiro'
import { nomeDoStatus } from '@/utils/status'
import pagina from './pagina.module.css'
import styles from './Pedidos.module.css'

export default function Pedidos() {
  const { estado, tentarDeNovo } = usePedidos()

  return (
    <>
      <h1>Seus pedidos</h1>

      {estado.status === 'carregando' && (
        <Carregando className={styles.lista} quantidade={4} altura="96px" />
      )}
      {estado.status === 'erro' && (
        <EstadoErro mensagem={estado.mensagem} onTentar={tentarDeNovo} />
      )}
      {estado.status === 'sucesso' && estado.dados.length === 0 && (
        <EstadoVazio
          icone={ReceiptText}
          titulo="Nenhum pedido ainda"
          texto="Quando você pedir, ele aparece aqui."
        >
          <Link to="/" className={classeBotao()}>
            Fazer meu primeiro pedido
          </Link>
        </EstadoVazio>
      )}
      {estado.status === 'sucesso' && estado.dados.length > 0 && (
        <ul className={styles.lista}>
          {estado.dados.map((pedido) => (
            <li key={pedido.id} className={`${pagina.painel} ${styles.pedido}`}>
              <h2 className={styles.numero}>
                <Link to={`/pedidos/${pedido.id}`}>Pedido {pedido.numero}</Link>
              </h2>
              <Selo tipo={pedido.status === 'CANCELADO' ? 'esgotado' : 'neutro'}>
                {nomeDoStatus[pedido.status]}
              </Selo>
              <p className={styles.data}>
                <time dateTime={pedido.criadoEm}>{formatarData(pedido.criadoEm)}</time> ·{' '}
                {pedido.itens.reduce((soma, i) => soma + i.quantidade, 0)} itens
              </p>
              <p className={styles.total}>{formatarMoeda(pedido.total)}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
