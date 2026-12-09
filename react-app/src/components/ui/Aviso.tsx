import { CircleAlert, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import Botao from './Botao'
import styles from './Aviso.module.css'

interface Props {
  icone: LucideIcon
  titulo: string
  texto?: string
  children?: ReactNode
}

/** Estado vazio: "Nada por aqui…", com uma ação para sair dele. */
export function EstadoVazio({ icone: Icone, titulo, texto, children }: Props) {
  return (
    <div className={styles.aviso}>
      <Icone aria-hidden="true" size={48} className={styles.icone} />
      <h2 className={styles.titulo}>{titulo}</h2>
      {texto && <p className={styles.texto}>{texto}</p>}
      {children}
    </div>
  )
}

/** Erro ao carregar. role="alert" faz o leitor de tela anunciar. */
export function EstadoErro({
  mensagem,
  onTentar,
}: {
  mensagem: string
  onTentar: () => void
}) {
  return (
    <div role="alert" className={`${styles.aviso} ${styles.erro}`}>
      <CircleAlert aria-hidden="true" size={48} className={styles.icone} />
      <h2 className={styles.titulo}>Deu ruim na cozinha</h2>
      <p className={styles.texto}>{mensagem}</p>
      <Botao variante="secundaria" onClick={onTentar}>
        Tentar de novo
      </Botao>
    </div>
  )
}
