import { useEffect, useState } from 'react'
import { ApiError } from '@/api/apiClient'

/**
 * Os três estados possíveis de uma busca. Um campo "status" só, em vez de vários
 * booleanos (carregando, temErro…), impede combinações impossíveis.
 * O estado "vazio" é decidido na tela: sucesso com lista vazia.
 */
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
  // Cada clique em "Tentar de novo" soma 1 e faz o useEffect rodar outra vez.
  const [tentativa, setTentativa] = useState(0)
  // Guarda a resposta junto com a busca e a tentativa que a geraram,
  // para saber se ela ainda vale (ver "atual" lá embaixo).

  const [resposta, setResposta] = useState<{
    buscar: typeof buscar
    tentativa: number
    estado: Estado<T>
  }>()

  useEffect(() => {
    // AbortController permite cancelar o fetch se a pessoa sair da tela antes da resposta.
    const controller = new AbortController()
    const guardar = (estado: Estado<T>) => {
      // Se a tela já saiu ou a busca mudou, a resposta é ignorada.
      if (!controller.signal.aborted) setResposta({ buscar, tentativa, estado })
    }

    // then recebe duas funções: a primeira roda no sucesso, a segunda no erro.
    buscar(controller.signal).then(
      (dados) => guardar({ status: 'sucesso', dados }),
      (erro: Error) =>
        guardar({
          status: 'erro',
          mensagem: erro.message,
          codigoHttp: erro instanceof ApiError ? erro.status : undefined,
        }),
    )

    // Limpeza: o React chama esta função quando a tela sai ou antes de buscar de novo.
    return () => controller.abort()
  }, [buscar, tentativa])

  // Enquanto a resposta guardada não for da busca atual, está carregando.
  const atual = resposta?.buscar === buscar && resposta.tentativa === tentativa
  const estado: Estado<T> = atual ? resposta.estado : { status: 'carregando' }

  return { estado, tentarDeNovo: () => setTentativa((n) => n + 1) }
}
