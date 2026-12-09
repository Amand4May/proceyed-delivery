import { ArrowLeft, CircleAlert, ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { ApiError } from '@/api/apiClient'
import { criarPedido } from '@/api/pedidosService'
import { EstadoVazio } from '@/components/ui/Aviso'
import Botao from '@/components/ui/Botao'
import { classeBotao } from '@/components/ui/classeBotao'
import { useCarrinho } from '@/context/carrinhoContext'
import { subtotalDoItem } from '@/context/cartReducer'
import { useClienteSalvo } from '@/context/clienteSalvo'
import { formatarMoeda } from '@/utils/dinheiro'
import { formatarCep, formatarTelefone } from '@/utils/formatos'
import pagina from './pagina.module.css'
import styles from './Checkout.module.css'

/*
 * Revisão final: endereço, itens e total, e o botão "Confirmar pedido".
 * Se não houver cliente escolhido, volta para a identificação.
 */
export default function Checkout() {
  const navigate = useNavigate()
  const { itens, total, dispatch } = useCarrinho()
  const [cliente] = useClienteSalvo()
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<{ mensagem: string; doCarrinho: boolean } | null>(null)

  if (itens.length === 0)
    return (
      <>
        <h1>Revise seu pedido</h1>
        <EstadoVazio icone={ShoppingBag} titulo="Carrinho vazio">
          <Link to="/" className={classeBotao()}>
            Ver o cardápio
          </Link>
        </EstadoVazio>
      </>
    )

  if (!cliente) return <Navigate to="/identificacao" replace />

  async function confirmar() {
    // Desabilita o botão enquanto envia, para não criar dois pedidos com dois cliques.
    setEnviando(true)
    setErro(null)
    try {
      // Só ids e quantidades: o preço quem calcula é a API.
      const pedido = await criarPedido({
        clienteId: cliente!.id,
        itens: itens.map((item) => ({
          produtoId: item.produtoId,
          quantidade: item.quantidade,
          adicionaisIds: item.adicionais.map((a) => a.id),
          ...(item.observacao && { observacao: item.observacao }),
        })),
      })
      // RN-005: só limpa o carrinho depois que a API confirmou.
      dispatch({ tipo: 'limpar' })
      navigate(`/pedidos/${pedido.id}`, { state: { novo: true }, replace: true })
    } catch (e) {
      // RN-006: o carrinho continua como estava.
      const doCarrinho = e instanceof ApiError && e.status === 409
      setErro({
        mensagem: e instanceof Error ? e.message : 'Algo deu errado.',
        doCarrinho,
      })
      setEnviando(false)
    }
  }

  const { endereco } = cliente

  return (
    <>
      <Link to="/carrinho" className={pagina.voltar}>
        <ArrowLeft aria-hidden="true" size={20} />
        Voltar ao carrinho
      </Link>
      <h1>Revise seu pedido</h1>

      <div className={styles.layout}>
        <section className={pagina.painel} aria-labelledby="titulo-entrega">
          <div className={styles.cabecalho}>
            <h2 id="titulo-entrega">Entrega</h2>
            <Link to="/identificacao">Alterar</Link>
          </div>
          <p>
            <strong>{cliente.nome}</strong> · {formatarTelefone(cliente.telefone)}
            <span className={styles.extra}>
              {endereco.rua}, {endereco.numero}
              {endereco.complemento && ` – ${endereco.complemento}`} · {endereco.bairro},{' '}
              {endereco.cidade} · CEP {formatarCep(endereco.cep)}
            </span>
          </p>
          <p className={styles.extra}>Pagamento na entrega.</p>
        </section>

        <section className={pagina.painel} aria-labelledby="titulo-itens">
          <div className={styles.cabecalho}>
            <h2 id="titulo-itens">Itens</h2>
            <Link to="/carrinho">Editar</Link>
          </div>
          <ul className={styles.itens}>
            {itens.map((item) => (
              <li key={item.chave} className={styles.item}>
                <span>
                  {item.quantidade}× {item.nome}
                  {item.adicionais.length > 0 && (
                    <span className={styles.extra}>
                      + {item.adicionais.map((a) => a.nome).join(', ')}
                    </span>
                  )}
                  {item.observacao && (
                    <span className={styles.extra}>“{item.observacao}”</span>
                  )}
                </span>
                <span>{formatarMoeda(subtotalDoItem(item))}</span>
              </li>
            ))}
          </ul>
          <p className={pagina.linhaTotal}>
            <span>Total</span>
            <span>{formatarMoeda(total)}</span>
          </p>
        </section>
      </div>

      {erro && (
        <div
          className={pagina.alerta}
          role="alert"
          style={{ marginTop: 'var(--espaco-4)' }}
        >
          <CircleAlert aria-hidden="true" size={20} />
          <p>
            {erro.mensagem} Seu carrinho foi mantido.{' '}
            {erro.doCarrinho && <Link to="/carrinho">Ajustar o carrinho</Link>}
          </p>
        </div>
      )}

      <div className={pagina.acoes}>
        <Botao onClick={confirmar} disabled={enviando}>
          {enviando ? 'Enviando pedido…' : `Confirmar pedido • ${formatarMoeda(total)}`}
        </Botao>
      </div>
    </>
  )
}
