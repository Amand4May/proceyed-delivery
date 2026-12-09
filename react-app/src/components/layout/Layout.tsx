import { Flame, ReceiptText, ShoppingBag, UtensilsCrossed } from 'lucide-react'
import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useCarrinho } from '@/context/carrinhoContext'
import styles from './Layout.module.css'

const itensNav = [
  { para: '/', texto: 'Cardápio', Icone: UtensilsCrossed },
  { para: '/carrinho', texto: 'Carrinho', Icone: ShoppingBag },
  { para: '/pedidos', texto: 'Pedidos', Icone: ReceiptText },
]

export default function Layout() {
  const { pathname } = useLocation()
  const { quantidadeTotal } = useCarrinho()

  // Cada tela nova começa do topo.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className={styles.pagina}>
      <a className={styles.pular} href="#conteudo">
        Pular para o conteúdo
      </a>

      <header className={styles.topo}>
        <div className={styles.topoConteudo}>
          <Link to="/" className={styles.marca}>
            <Flame aria-hidden="true" className={styles.marcaIcone} />
            Brasa &amp; Pão
          </Link>

          {/* Uma navegação só: o CSS a põe embaixo no celular e no topo no tablet. */}
          <nav aria-label="Principal" className={styles.nav}>
            <ul className={styles.lista}>
              {itensNav.map(({ para, texto, Icone }) => (
                <li key={para}>
                  <NavLink to={para} end={para === '/'} className={styles.link}>
                    <span className={styles.icone}>
                      <Icone aria-hidden="true" size={22} />
                      {para === '/carrinho' && quantidadeTotal > 0 && (
                        <span className={styles.contador} aria-hidden="true">
                          {quantidadeTotal}
                        </span>
                      )}
                    </span>
                    {texto}
                    {para === '/carrinho' && quantidadeTotal > 0 && (
                      <span className="visualmente-oculto">
                        , {quantidadeTotal} itens
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="conteudo" tabIndex={-1} className={styles.conteudo}>
        <Outlet />
      </main>
    </div>
  )
}
