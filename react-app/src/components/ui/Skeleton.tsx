import styles from './Skeleton.module.css'

export default function Skeleton({ altura }: { altura: string }) {
  return <div className={styles.bloco} style={{ height: altura }} />
}

/** Lista de blocos cinzas enquanto carrega, com aviso para leitor de tela. */
export function Carregando({ quantidade = 6, altura = '300px', className = '' }) {
  return (
    <div role="status" className={className}>
      <span className="visualmente-oculto">Carregando…</span>
      {Array.from({ length: quantidade }, (_, i) => (
        <Skeleton key={i} altura={altura} />
      ))}
    </div>
  )
}
