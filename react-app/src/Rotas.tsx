// Separado do App para os testes poderem usar um MemoryRouter.
import { Route, Routes } from 'react-router'
import Layout from './components/layout/Layout'
import Cardapio from './pages/Cardapio'
import Carrinho from './pages/Carrinho'
import Checkout from './pages/Checkout'
import Comprovante from './pages/Comprovante'
import Identificacao from './pages/Identificacao'
import NaoEncontrada from './pages/NaoEncontrada'
import Pedidos from './pages/Pedidos'
import Produto from './pages/Produto'

export default function Rotas() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Cardapio />} />
        <Route path="produto/:id" element={<Produto />} />
        <Route path="carrinho" element={<Carrinho />} />
        <Route path="identificacao" element={<Identificacao />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="pedidos" element={<Pedidos />} />
        <Route path="pedidos/:id" element={<Comprovante />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  )
}
