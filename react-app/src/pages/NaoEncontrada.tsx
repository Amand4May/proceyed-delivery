import { Link } from 'react-router'

export default function NaoEncontrada() {
  return (
    <>
      <h1>Nada por aqui…</h1>
      <p>
        Essa página não existe. <Link to="/">Voltar ao cardápio</Link>
      </p>
    </>
  )
}
