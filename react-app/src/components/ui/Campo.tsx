import { CircleAlert } from 'lucide-react'
import type { InputHTMLAttributes } from 'react'
import styles from './Campo.module.css'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  rotulo: string
  erro?: string
}

/**
 * Campo de formulário acessível: o label aponta para o input,
 * aria-invalid marca o erro e aria-describedby liga a mensagem ao campo
 * (o leitor de tela lê a mensagem junto com o rótulo).
 */
export default function Campo({ id, rotulo, erro, className, ...props }: Props) {
  const idErro = `${id}-erro`
  return (
    <div className={`${styles.campo} ${className ?? ''}`}>
      <label htmlFor={id} className={styles.rotulo}>
        {rotulo}
      </label>
      <input
        id={id}
        name={id}
        className={styles.input}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? idErro : undefined}
        {...props}
      />
      {erro && (
        <p id={idErro} className={styles.erro}>
          <CircleAlert aria-hidden="true" size={16} />
          {erro}
        </p>
      )}
    </div>
  )
}
