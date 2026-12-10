import type { AllergyDeclaration, Order } from '../data/types'
import { cartTotal, type ResolvedLine } from './cart'
import { findCartConflicts } from './cartConflicts'
import type { TableResult } from './table'

export const FIRST_ORDER_NUMBER = 101
export const MAX_STORED_ORDERS = 20

export type SubmitBlocker = 'empty-cart' | 'no-table' | 'allergy-conflict' | 'unavailable-dish'

export const BLOCKER_MESSAGES: Record<SubmitBlocker, string> = {
  'empty-cart': 'Tu pedido está vacío.',
  'no-table': 'No detectamos una mesa válida. Escanea de nuevo el código QR de tu mesa.',
  'allergy-conflict':
    'Hay platos que contienen alérgenos que marcaste. Resuélvelo antes de enviar.',
  'unavailable-dish': 'Hay platos agotados en tu pedido. Quítalos para continuar.',
}

// The only place that decides if an order can be sent, and why not
export function getSubmitBlockers(
  table: TableResult,
  lines: readonly ResolvedLine[],
  declaration: AllergyDeclaration,
): SubmitBlocker[] {
  const blockers: SubmitBlocker[] = []
  if (lines.length === 0) blockers.push('empty-cart')
  if (table.status !== 'valid') blockers.push('no-table')
  if (findCartConflicts(lines, declaration.allergens).length > 0) blockers.push('allergy-conflict')
  if (lines.some(({ item }) => !item.available)) blockers.push('unavailable-dish')
  return blockers
}

export interface BuildOrderInput {
  table: TableResult
  lines: readonly ResolvedLine[]
  declaration: AllergyDeclaration
  number: number
  now: Date
}

export type BuildOrderResult = { ok: true; order: Order } | { ok: false; blockers: SubmitBlocker[] }

// The order is a snapshot: names, prices and allergens are copied, not referenced
export function buildOrder(input: BuildOrderInput): BuildOrderResult {
  const { table, lines, declaration } = input
  const blockers = getSubmitBlockers(table, lines, declaration)
  // The second condition only narrows the type: with no blockers the table is valid
  if (blockers.length > 0 || table.status !== 'valid') return { ok: false, blockers }

  const order: Order = {
    number: input.number,
    table: table.table,
    createdAt: input.now.toISOString(),
    lines: lines.map(({ line, item }) => ({
      itemId: item.id,
      name: item.name,
      unitPrice: item.price,
      quantity: line.quantity,
      note: line.note.trim(),
      allergens: [...item.allergens],
    })),
    allergies: {
      allergens: [...declaration.allergens],
      otherRestrictions: declaration.otherRestrictions,
    },
    total: cartTotal(lines),
    status: 'received',
  }
  return { ok: true, order }
}

export function nextOrderNumber(orders: readonly Order[]): number {
  return orders.reduce((max, order) => Math.max(max, order.number), FIRST_ORDER_NUMBER - 1) + 1
}

export function addOrder(orders: readonly Order[], order: Order): Order[] {
  return [...orders, order].slice(-MAX_STORED_ORDERS)
}
