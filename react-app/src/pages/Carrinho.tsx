import { CircleAlert, ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { EstadoVazio } from '@/components/ui/Aviso'
import Botao from '@/components/ui/Botao'
import { classeBotao } from '@/components/ui/classeBotao'
import FotoProduto from '@/components/ui/FotoProduto'
import SeletorQuantidade from '@/components/ui/SeletorQuantidade'
import { useCarrinho } from '@/context/carrinhoContext'
import { maximoDaLinha, subtotalDoItem, type ItemCarrinho } from '@/context/cartReducer'
import { useProdutos } from '@/hooks/useProdutos'
import type { Produto } from '@/types'
import { formatarMoeda } from '@/utils/dinheiro'
import { esgotado } from '@/utils/produtos'
import pagina from './pagina.module.css'
import styles from './Carrinho.module.css'

/** Confere o item com o cardápio atual: pode ter esgotado depois de entrar no carrinho. */
function problemaDoItem(item: ItemCarrinho, produtos: Produto[] | null) {
  const atual = produtos?.find((p) => p.id === item.produtoId)
  if (!produtos) return null
  if (!atual || esgotado(atual)) return 'Esgotou. Remova para continuar.'
  if (item.quantidade > atual.estoque)
    return `Só restam ${atual.estoque}. Diminua a quantidade.`
  return null
}

/*
 * Carrinho: alterar quantidades, remover itens e ver o total.
 * Também busca o cardápio atual para avisar se algum item esgotou
 * depois de entrar no carrinho (RN-002).
 */
export default function Carrinho() {
  const { itens, total, dispatch } = useCarrinho()
  const { estado } = useProdutos()
  const produtos = estado.status === 'sucesso' ? estado.dados : null

  if (itens.length === 0)
    return (
      <>
        <h1>Seu carrinho</h1>
        <EstadoVazio
          icone={ShoppingBag}
          titulo="Carrinho vazio"
          texto="Bateu a fome? Escolha algo no cardápio."
        >
          <Link to="/" className={classeBotao()}>
            Ver o cardápio
          </Link>
        </EstadoVazio>
      </>
    )

  const comProblema = itens.filter((item) => problemaDoItem(item, produtos))

  return (
    <>
      <h1>Seu carrinho</h1>
      <div className={styles.layout}>
        <ul className={styles.lista}>
          {itens.map((item) => {
            const problema = problemaDoItem(item, produtos)
            return (
              <li
                key={item.chave}
                className={`${styles.item} ${problema ? styles.itemProblema : ''}`}
              >
                <FotoProduto src={item.imagem} alt="" className={styles.foto} />
                <div className={styles.dados}>
                  <h2 className={styles.nome}>{item.nome}</h2>
                  {item.adicionais.length > 0 && (
                    <p className={styles.extra}>
                      + {item.adicionais.map((a) => a.nome).join(', ')}
                    </p>
                  )}
                  {item.observacao && <p className={styles.extra}>“{item.observacao}”</p>}
                  {problema && (
                    <p className={styles.problema}>
                      <CircleAlert aria-hidden="true" size={16} />
                      {problema}
                    </p>
                  )}
                  <div className={styles.controles}>
                    <SeletorQuantidade
                      valor={item.quantidade}
                      maximo={maximoDaLinha(itens, item)}
                      rotulo={item.nome}
                      onChange={(quantidade) =>
                        dispatch({
                          tipo: 'alterarQuantidade',
                          chave: item.chave,
                          quantidade,
                        })
                      }
                    />
                    <span className={styles.subtotal}>
                      {formatarMoeda(subtotalDoItem(item))}
                    </span>
                    <Botao
                      variante="fantasma"
                      onClick={() => dispatch({ tipo: 'remover', chave: item.chave })}
                      aria-label={`Remover ${item.nome}`}
                    >
                      <Trash2 aria-hidden="true" size={18} />
                      Remover
                    </Botao>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        <section className={pagina.painel} aria-labelledby="titulo-total">
          <h2 id="titulo-total" className="visualmente-oculto">
            Resumo
          </h2>
          <p className={pagina.linhaTotal}>
            <span>Total</span>
            <span>{formatarMoeda(total)}</span>
          </p>
          <p className={pagina.subtitulo}>Entrega grátis. Pagamento na entrega.</p>
          {comProblema.length > 0 && (
            <p className={pagina.alerta} role="alert">
              <CircleAlert aria-hidden="true" size={20} />
              Ajuste os itens marcados antes de continuar.
            </p>
          )}
          {comProblema.length > 0 ? (
            <Botao largo disabled>
              Continuar
            </Botao>
          ) : (
            <Link to="/identificacao" className={classeBotao('primaria', true)}>
              Continuar
            </Link>
          )}
          <Link to="/" className={classeBotao('secundaria', true)}>
            Adicionar mais itens
          </Link>
        </section>
      </div>
    </>
  )
}
