import { CircleCheck } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { AvisoContext } from './avisoContext'
import styles from './AvisoProvider.module.css'

export default function AvisoProvider({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<{ mensagem: string; id: number } | null>(null)

  useEffect(() => {
    if (!aviso) return
    const timer = setTimeout(() => setAviso(null), 3000)
    return () => clearTimeout(timer)
  }, [aviso])

  return (
    <AvisoContext value={(mensagem) => setAviso({ mensagem, id: Date.now() })}>
      {children}
      {/* A região existe sempre, para o leitor de tela anunciar quando o texto mudar. */}
      <div role="status" className={styles.regiao}>
        {aviso && (
          <p key={aviso.id} className={styles.aviso}>
            <CircleCheck aria-hidden="true" size={20} />
            {aviso.mensagem}
          </p>
        )}
      </div>
    </AvisoContext>
  )
}
