import { Ban, Flame } from 'lucide-react'
import type { ReactNode } from 'react'
import styles from './Selo.module.css'

type Tipo = 'destaque' | 'esgotado' | 'neutro' | 'sucesso'

export default function Selo({ tipo, children }: { tipo: Tipo; children: ReactNode }) {
  // Esgotado nunca é só cor: tem ícone e texto.
  const Icone = tipo === 'esgotado' ? Ban : tipo === 'destaque' ? Flame : null
  return (
    <span className={`${styles.selo} ${styles[tipo]}`}>
      {Icone && <Icone aria-hidden="true" size={14} />}
      {children}
    </span>
  )
}
