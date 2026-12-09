import { ArrowLeft, Ban, SearchX } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { EstadoErro, EstadoVazio } from '@/components/ui/Aviso'
import { useAviso } from '@/components/ui/avisoContext'
import Botao from '@/components/ui/Botao'
import { classeBotao } from '@/components/ui/classeBotao'
import FotoProduto from '@/components/ui/FotoProduto'
import SeletorQuantidade from '@/components/ui/SeletorQuantidade'
import Selo from '@/components/ui/Selo'
import Skeleton from '@/components/ui/Skeleton'
import { useCarrinho } from '@/context/carrinhoContext'
import { quantidadeDoProduto } from '@/context/cartReducer'
import { useProduto } from '@/hooks/useProduto'
import type { Produto as TipoProduto } from '@/types'
import { arredondarCentavos, formatarMoeda } from '@/utils/dinheiro'
import { esgotado } from '@/utils/produtos'
import pagina from './pagina.module.css'
import styles from './Produto.module.css'

function Detalhe({ produto }: { produto: TipoProduto }) {
  const { itens, dispatch } = useCarrinho()
  const avisar = useAviso()
  const navigate = useNavigate()
  const [quantidade, setQuantidade] = useState(1)
  const [escolhidos, setEscolhidos] = useState<string[]>([])
  const [observacao, setObservacao] = useState('')

  const semEstoque = esgotado(produto)
  const livre = produto.estoque - quantidadeDoProduto(itens, produto.id)
  const adicionais = produto.adicionais.filter((a) => escolhidos.includes(a.id))
  const precoUnidade = produto.preco + adicionais.reduce((soma, a) => soma + a.preco, 0)
  const total = arredondarCentavos(quantidade * precoUnidade)

  function alternar(id: string) {
    setEscolhidos((atual) =>
      atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id],
    )
  }

  function adicionar() {
    dispatch({ tipo: 'adicionar', produto, quantidade, adicionais, observacao })
    avisar(`${quantidade}× ${produto.nome} foi pro carrinho`)
    navigate('/')
  }

  return (
    <div className={styles.detalhe}>
      <FotoProduto src={produto.imagem} alt={produto.nome} className={styles.foto} />

      <div className={styles.info}>
        {semEstoque && <Selo tipo="esgotado">Esgotado</Selo>}
        <h1>{produto.nome}</h1>
        <p>{produto.descricao}</p>
        <p className={styles.preco}>{formatarMoeda(produto.preco)}</p>

        {semEstoque ? (
          <p className={pagina.alerta} role="status">
            <Ban aria-hidden="true" size={20} />
            Este item acabou por hoje. Que tal escolher outro?
          </p>
        ) : (
          <>
            {produto.adicionais.length > 0 && (
              <fieldset className={styles.grupo}>
                <legend>Adicionais (opcional)</legend>
                {produto.adicionais.map((a) => (
                  <label key={a.id} className={styles.opcao}>
                    <input
                      type="checkbox"
                      checked={escolhidos.includes(a.id)}
                      onChange={() => alternar(a.id)}
                    />
                    <span>{a.nome}</span>
                    <span>{a.preco > 0 ? `+ ${formatarMoeda(a.preco)}` : 'Grátis'}</span>
                  </label>
                ))}
              </fieldset>
            )}

            <div>
              <label htmlFor="observacao" className={styles.rotulo}>
                Observação (opcional)
              </label>
              <textarea
                id="observacao"
                className={styles.observacao}
                maxLength={140}
                value={observacao}
                onChange={(e) => setObservacao(e.target.value)}
                placeholder="Ex.: ponto da carne, sabor do refri…"
                aria-describedby="ajuda-observacao"
              />
              <p id="ajuda-observacao" className={styles.ajuda}>
                {observacao.length}/140 caracteres
              </p>
            </div>

            {livre <= 0 ? (
              <p className={pagina.alerta} role="status">
                <Ban aria-hidden="true" size={20} />
                Você já colocou no carrinho todo o estoque deste item.
              </p>
            ) : (
              <div className={styles.comprar}>
                <SeletorQuantidade
                  valor={quantidade}
                  maximo={livre}
                  rotulo={produto.nome}
                  onChange={setQuantidade}
                />
                <Botao onClick={adicionar}>Adicionar • {formatarMoeda(total)}</Botao>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default function Produto() {
  const id = Number(useParams().id)
  const { estado, tentarDeNovo } = useProduto(id)

  return (
    <>
      <Link to="/" className={pagina.voltar}>
        <ArrowLeft aria-hidden="true" size={20} />
        Voltar ao cardápio
      </Link>

      {estado.status === 'carregando' && (
        <div role="status">
          <span className="visualmente-oculto">Carregando produto…</span>
          <Skeleton altura="360px" />
        </div>
      )}
      {estado.status === 'erro' &&
        (estado.codigoHttp === 404 ? (
          <EstadoVazio icone={SearchX} titulo="Produto não encontrado">
            <Link to="/" className={classeBotao('secundaria')}>
              Ver o cardápio
            </Link>
          </EstadoVazio>
        ) : (
          <EstadoErro mensagem={estado.mensagem} onTentar={tentarDeNovo} />
        ))}
      {/* key: ao trocar de produto, o formulário começa do zero. */}
      {estado.status === 'sucesso' && (
        <Detalhe key={estado.dados.id} produto={estado.dados} />
      )}
    </>
  )
}
