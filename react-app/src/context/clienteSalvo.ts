import { useEstadoSalvo } from '@/hooks/useEstadoSalvo'
import type { Cliente } from '@/types'

/** Cliente escolhido na identificação, guardado no navegador até o checkout. */
export function useClienteSalvo() {
  return useEstadoSalvo<Cliente | null>('burger-dos-dev:cliente', null)
}
