import { ORDER_STATUSES } from '../data/orderStatus'
import type { Order, OrderLine } from '../data/types'
import { toDeclaration } from './allergyStorage'
import { MAX_QUANTITY } from './cart'
import { MAX_TABLE } from './table'

export const ORDERS_STORAGE_KEY = 'menu-qr:orders'

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0
}

function parseOrderLine(value: unknown): OrderLine | null {
  if (!isRecord(value)) return null
  const { itemId, name, unitPrice, quantity, note, allergens } = value
  if (typeof itemId !== 'string' || typeof name !== 'string' || typeof note !== 'string') {
    return null
  }
  if (!isPositiveInteger(unitPrice) || !isPositiveInteger(quantity)) return null
  if (quantity > MAX_QUANTITY) return null
  if (!Array.isArray(allergens) || !allergens.every((entry) => typeof entry === 'string')) {
    return null
  }
  return { itemId, name, unitPrice, quantity, note, allergens }
}

function parseOrder(value: unknown): Order | null {
  if (!isRecord(value)) return null
  const { number, table, createdAt, lines, allergies, total, status } = value
  if (!isPositiveInteger(number) || !isPositiveInteger(table) || table > MAX_TABLE) return null
  if (typeof createdAt !== 'string' || Number.isNaN(Date.parse(createdAt))) return null
  if (!Array.isArray(lines) || lines.length === 0) return null

  const parsedLines: OrderLine[] = []
  for (const entry of lines) {
    const parsed = parseOrderLine(entry)
    if (parsed === null) return null
    parsedLines.push(parsed)
  }

  const declaration = toDeclaration(allergies)
  if (declaration === null) return null
  const orderStatus = ORDER_STATUSES.find((candidate) => candidate === status)
  if (orderStatus === undefined) return null

  // A total that does not match the lines means the data was tampered with
  const expectedTotal = parsedLines.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  if (total !== expectedTotal) return null

  return {
    number,
    table,
    createdAt,
    lines: parsedLines,
    allergies: declaration,
    total: expectedTotal,
    status: orderStatus,
  }
}

// History is not critical, so a bad entry is dropped on its own
export function parseOrders(raw: string | null): Order[] {
  if (raw === null) return []
  try {
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) return []
    return data.flatMap((entry) => {
      const order = parseOrder(entry)
      return order === null ? [] : [order]
    })
  } catch {
    return []
  }
}

export function loadOrders(storage: StorageLike | null): Order[] {
  if (storage === null) return []
  try {
    return parseOrders(storage.getItem(ORDERS_STORAGE_KEY))
  } catch {
    return []
  }
}

export function saveOrders(storage: StorageLike | null, orders: readonly Order[]): boolean {
  if (storage === null) return false
  try {
    storage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders))
    return true
  } catch {
    return false
  }
}
