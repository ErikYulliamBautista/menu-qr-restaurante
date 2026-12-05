import type { CartLine } from '../data/types'
import { MAX_NOTE_LENGTH, MAX_QUANTITY } from './cart'

export const CART_STORAGE_KEY = 'menu-qr:cart'

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

function parseLine(value: unknown): CartLine | null {
  if (typeof value !== 'object' || value === null) return null
  const { id, itemId, quantity, note } = value as Record<string, unknown>
  if (typeof id !== 'string' || id === '') return null
  if (typeof itemId !== 'string' || typeof note !== 'string') return null
  if (note.length > MAX_NOTE_LENGTH) return null
  if (typeof quantity !== 'number' || !Number.isInteger(quantity)) return null
  if (quantity < 1 || quantity > MAX_QUANTITY) return null
  return { id, itemId, quantity, note }
}

// A malformed line means the stored data is untrustworthy: start with an empty cart.
// A line of a dish that is no longer orderable is just dropped.
export function parseCart(raw: string | null, orderableItemIds: readonly string[]): CartLine[] {
  if (raw === null) return []
  try {
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) return []
    const lines: CartLine[] = []
    for (const entry of data) {
      const line = parseLine(entry)
      if (line === null) return []
      lines.push(line)
    }
    if (new Set(lines.map((line) => line.id)).size !== lines.length) return []
    return lines.filter((line) => orderableItemIds.includes(line.itemId))
  } catch {
    return []
  }
}

export function loadCart(
  storage: StorageLike | null,
  orderableItemIds: readonly string[],
): CartLine[] {
  if (storage === null) return []
  try {
    return parseCart(storage.getItem(CART_STORAGE_KEY), orderableItemIds)
  } catch {
    return []
  }
}

export function saveCart(storage: StorageLike | null, lines: readonly CartLine[]): boolean {
  if (storage === null) return false
  try {
    storage.setItem(CART_STORAGE_KEY, JSON.stringify(lines))
    return true
  } catch {
    return false
  }
}
