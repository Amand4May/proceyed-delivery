import { ArrowLeft, CircleCheck, Printer, SearchX } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router'
import { EstadoErro, EstadoVazio } from '@/components/ui/Aviso'
import Botao from '@/components/ui/Botao'
import { classeBotao } from '@/components/ui/classeBotao'
import Logo from '@/components/ui/Logo'
import Skeleton from '@/components/ui/Skeleton'
import { usePedido } from '@/hooks/usePedido'
import type { Pedido } from '@/types'
import { formatarData } from '@/utils/datas'
import { formatarMoeda } from '@/utils/dinheiro'
import { formatarCep, formatarTelefone } from '@/utils/formatos'
import { nomeDoStatus } from '@/utils/status'
import pagina from './pagina.module.css'
import styles from './Comprovante.module.css'

function Comanda({ pedido, novo }: { pedido: Pedido; novo: boolean }) {
  const { enderecoEntrega: e } = pedido
  return (
    <>
      {novo ? (
        <div className={styles.sucesso} role="status">
          <CircleCheck aria-hidden="true" size={32} />
          <div>
            <h1>Seu pedido foi pra chapa!</h1>
            <p>Já estamos preparando. Guarde o comprovante abaixo.</p>
          </div>
        </div>
      ) : (
        <>
          <Link to="/pedidos" className={pagina.voltar}>
            <ArrowLeft aria-hidden="true" size={20} />
            Voltar aos pedidos
          </Link>
          <h1 className="visualmente-oculto">Comprovante do pedido {pedido.numero}</h1>
        </>
      )}

      <article
        className={styles.comanda}
        aria-label={`Comanda do pedido ${pedido.numero}`}
      >
        <div className={styles.topo}>
          <Logo className={styles.logo} />
          <p className={styles.marca}>Burger dos Dev</p>
          <p>Hamburgueria artesanal</p>
        </div>
        <hr className={styles.divisor} />
        <p className={styles.linha}>
          <span>Pedido</span>
          <strong>{pedido.numero}</strong>
        </p>
        <p className={styles.linha}>
          <span>Data</span>
          <time dateTime={pedido.criadoEm}>{formatarData(pedido.criadoEm)}</time>
        </p>
        <p className={styles.linha}>
          <span>Status</span>
          <strong>{nomeDoStatus[pedido.status]}</strong>
        </p>
        <hr className={styles.divisor} />
        <p>
          <strong>{pedido.cliente.nome}</strong> ·{' '}
          {formatarTelefone(pedido.cliente.telefone)}
        </p>
        <p>
          {e.rua}, {e.numero}
          {e.complemento && ` – ${e.complemento}`}
        </p>
        <p>
          {e.bairro}, {e.cidade} · CEP {formatarCep(e.cep)}
        </p>
        <hr className={styles.divisor} />
        <ul className={styles.itens}>
          {pedido.itens.map((item, i) => (
            <li key={i}>
              <span className={styles.linha}>
                <span>
                  {item.quantidade}× {item.nomeProduto}
                </span>
                <span>{formatarMoeda(item.subtotal)}</span>
              </span>
              <span className={styles.extra}>
                {formatarMoeda(item.precoUnitario)} cada
              </span>
              {item.adicionais.map((a) => (
                <span key={a.id} className={styles.extra}>
                  + {a.nome} {a.preco > 0 && `(${formatarMoeda(a.preco)})`}
                </span>
              ))}
              {item.observacao && (
                <span className={styles.extra}>Obs.: {item.observacao}</span>
              )}
            </li>
          ))}
        </ul>
        <hr className={styles.divisor} />
        <p className={`${styles.linha} ${styles.total}`}>
          <span>TOTAL</span>
          <span>{formatarMoeda(pedido.total)}</span>
        </p>
        <p>Pagamento na entrega</p>
        <p className={styles.rodape}>Obrigado pela preferência!</p>
      </article>

      <div className={styles.acoes}>
        <Botao onClick={() => window.print()}>
          <Printer aria-hidden="true" size={20} />
          Imprimir comprovante
        </Botao>
        <Link to="/" className={classeBotao('secundaria')}>
          Voltar ao cardápio
        </Link>
      </div>
    </>
  )
}

export default function Comprovante() {
  const id = Number(useParams().id)
  const novo = Boolean((useLocation().state as { novo?: boolean } | null)?.novo)
  const { estado, tentarDeNovo } = usePedido(id)

  if (estado.status === 'carregando')
    return (
      <div role="status">
        <h1 className="visualmente-oculto">Carregando comprovante…</h1>
        <Skeleton altura="480px" />
      </div>
    )
  if (estado.status === 'erro')
    return (
      <>
        <h1 className="visualmente-oculto">Comprovante</h1>
        {estado.codigoHttp === 404 ? (
          <EstadoVazio icone={SearchX} titulo="Pedido não encontrado">
            <Link to="/pedidos" className={classeBotao('secundaria')}>
              Ver meus pedidos
            </Link>
          </EstadoVazio>
        ) : (
          <EstadoErro mensagem={estado.mensagem} onTentar={tentarDeNovo} />
        )}
      </>
    )
  return <Comanda pedido={estado.dados} novo={novo} />
}
