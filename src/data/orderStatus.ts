import type { OrderStatus } from './types'

export const ORDER_STATUSES: readonly OrderStatus[] = ['received', 'preparing', 'ready']

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  received: 'Recibido',
  preparing: 'Preparando',
  ready: 'Listo',
}
