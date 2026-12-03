/*
 * TELA TEMPORÁRIA — guia visual da Brasa & Pão.
 * Serve só para conferir se tokens, fontes e contraste estão funcionando.
 * No Dia 2 este arquivo passa a montar as rotas (React Router) e esta tela sai.
 */
import { Flame } from 'lucide-react'
import cardapio from '@/mocks/data/cardapio.json'
import { formatarMoeda } from '@/utils/dinheiro'
import styles from './App.module.css'

const cores = [
  { nome: 'Brasa', variavel: '--cor-brasa', uso: 'Ações, preço, carrinho' },
  { nome: 'Carvão', variavel: '--cor-carvao', uso: 'Texto principal' },
  { nome: 'Creme', variavel: '--cor-creme', uso: 'Fundo' },
  { nome: 'Mostarda', variavel: '--cor-mostarda', uso: 'Selos (fundo)' },
  { nome: 'Sucesso', variavel: '--cor-sucesso', uso: 'Disponível' },
  { nome: 'Erro', variavel: '--cor-erro', uso: 'Esgotado, validação' },
]

export default function App() {
  const totalProdutos = cardapio.produtos.length

  return (
    <div className={styles.pagina}>
      <header className={styles.topo}>
        <Flame aria-hidden="true" className={styles.icone} />
        <span className={styles.marca}>Brasa &amp; Pão</span>
      </header>

      <main className={styles.conteudo}>
        <h1 className={styles.titulo}>Bateu a fome?</h1>
        <p className={styles.subtitulo}>
          Guia visual temporário — {totalProdutos} produtos carregados do mock.
        </p>

        <section aria-labelledby="titulo-cores" className={styles.secao}>
          <h2 id="titulo-cores">Cores</h2>
          <ul className={styles.paleta}>
            {cores.map((cor) => (
              <li key={cor.variavel} className={styles.cor}>
                <span
                  className={styles.amostra}
                  style={{ background: `var(${cor.variavel})` }}
                  aria-hidden="true"
                />
                <strong>{cor.nome}</strong>
                <span className={styles.uso}>{cor.uso}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="titulo-componentes" className={styles.secao}>
          <h2 id="titulo-componentes">Botões, preço e selos</h2>
          <div className={styles.linha}>
            <button type="button" className={styles.botaoPrimario}>
              Adicionar • {formatarMoeda(38.9)}
            </button>
            <button type="button" className={styles.botaoSecundario}>
              Ver carrinho
            </button>
            <button type="button" className={styles.botaoPrimario} disabled>
              Esgotado
            </button>
          </div>
          <div className={styles.linha}>
            <span className={styles.preco}>{formatarMoeda(44.9)}</span>
            <span className={styles.seloDestaque}>Mais pedido</span>
            <span className={styles.seloEsgotado}>Esgotado hoje</span>
          </div>
        </section>
      </main>
    </div>
  )
}
