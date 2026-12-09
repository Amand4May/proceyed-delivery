import { useEffect, useState } from 'react'
import { ApiError } from '@/api/apiClient'

export type Estado<T> =
  | { status: 'carregando' }
  | { status: 'erro'; mensagem: string; codigoHttp?: number }
  | { status: 'sucesso'; dados: T }

/**
 * Busca dados e informa em que pé a busca está.
 * `buscar` precisa ser sempre a mesma função (declarada fora do componente
 * ou com useCallback), senão a busca se repete sem parar.
 */
export function useDados<T>(buscar: (signal: AbortSignal) => Promise<T>) {
  const [tentativa, setTentativa] = useState(0)
  const [resposta, setResposta] = useState<{
    buscar: typeof buscar
    tentativa: number
    estado: Estado<T>
  }>()

  useEffect(() => {
    const controller = new AbortController()
    const guardar = (estado: Estado<T>) => {
      // Se a tela já saiu ou a busca mudou, a resposta é ignorada.
      if (!controller.signal.aborted) setResposta({ buscar, tentativa, estado })
    }

    buscar(controller.signal).then(
      (dados) => guardar({ status: 'sucesso', dados }),
      (erro: Error) =>
        guardar({
          status: 'erro',
          mensagem: erro.message,
          codigoHttp: erro instanceof ApiError ? erro.status : undefined,
        }),
    )

    return () => controller.abort()
  }, [buscar, tentativa])

  // Enquanto a resposta guardada não for da busca atual, está carregando.
  const atual = resposta?.buscar === buscar && resposta.tentativa === tentativa
  const estado: Estado<T> = atual ? resposta.estado : { status: 'carregando' }

  return { estado, tentarDeNovo: () => setTentativa((n) => n + 1) }
}
