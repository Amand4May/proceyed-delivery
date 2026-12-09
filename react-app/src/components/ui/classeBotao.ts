import styles from './Botao.module.css'

export type Variante = 'primaria' | 'secundaria' | 'fantasma'

/** Classes do botão, para usar também em links (<Link className={classeBotao()}>). */
export function classeBotao(variante: Variante = 'primaria', largo = false) {
  return [styles.botao, styles[variante], largo && styles.largo].filter(Boolean).join(' ')
}
