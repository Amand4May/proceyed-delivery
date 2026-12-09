import { BrowserRouter } from 'react-router'
import Provedores from './Provedores'
import Rotas from './Rotas'

export default function App() {
  return (
    <BrowserRouter>
      <Provedores>
        <Rotas />
      </Provedores>
    </BrowserRouter>
  )
}
