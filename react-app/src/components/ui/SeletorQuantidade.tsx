import { Minus, Plus } from 'lucide-react'
import styles from './SeletorQuantidade.module.css'

interface Props {
  valor: number
  maximo: number
  /** Nome do produto, para os botões dizerem "Diminuir Clássico da Brasa". */
  rotulo: string
  onChange: (valor: number) => void
}

export default function SeletorQuantidade({ valor, maximo, rotulo, onChange }: Props) {
  return (
    <div className={styles.seletor} role="group" aria-label={`Quantidade de ${rotulo}`}>
      <button
        type="button"
        className={styles.botao}
        onClick={() => onChange(valor - 1)}
        disabled={valor <= 1}
        aria-label={`Diminuir ${rotulo}`}
      >
        <Minus aria-hidden="true" size={20} />
      </button>
      <output className={styles.valor} aria-live="polite">
        {valor}
      </output>
      <button
        type="button"
        className={styles.botao}
        onClick={() => onChange(valor + 1)}
        disabled={valor >= maximo}
        aria-label={`Aumentar ${rotulo}`}
      >
        <Plus aria-hidden="true" size={20} />
      </button>
    </div>
  )
}
