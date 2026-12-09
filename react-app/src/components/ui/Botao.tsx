import type { ButtonHTMLAttributes } from 'react'
import { classeBotao, type Variante } from './classeBotao'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante
  largo?: boolean
}

export default function Botao({ variante, largo, className, ...props }: Props) {
  return (
    <button
      type="button"
      {...props}
      className={[classeBotao(variante, largo), className].filter(Boolean).join(' ')}
    />
  )
}
