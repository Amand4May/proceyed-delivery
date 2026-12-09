import type { StatusPedido } from '@/types'

export const nomeDoStatus: Record<StatusPedido, string> = {
  RECEBIDO: 'Recebido',
  EM_PREPARO: 'Em preparo',
  ENTREGUE: 'Entregue',
  CANCELADO: 'Cancelado',
}
