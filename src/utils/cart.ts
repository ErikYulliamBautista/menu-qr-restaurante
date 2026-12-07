import type { CartLine, MenuItem } from '../data/types'

export const MAX_QUANTITY = 20
export const MAX_NOTE_LENGTH = 200

export interface ResolvedLine {
  line: CartLine
  item: MenuItem
  subtotal: number
}

function nextLineId(lines: readonly CartLine[]): string {
  const highest = lines.reduce((max, line) => {
    const number = Number(line.id.slice(1))
    return Number.isInteger(number) && number > max ? number : max
  }, 0)
  return `l${highest + 1}`
}

export function changeQuantity(
  lines: readonly CartLine[],
  lineId: string,
  delta: number,
): CartLine[] {
  return lines.flatMap((line) => {
    if (line.id !== lineId) return [line]
    const quantity = Math.min(MAX_QUANTITY, line.quantity + delta)
    return quantity <= 0 ? [] : [{ ...line, quantity }]
  })
}

export function addToCart(lines: readonly CartLine[], itemId: string, quantity = 1): CartLine[] {
  if (!Number.isInteger(quantity) || quantity < 1) return [...lines]
  const existing = lines.find((line) => line.itemId === itemId && line.note === '')
  if (existing) return changeQuantity(lines, existing.id, quantity)
  return [
    ...lines,
    { id: nextLineId(lines), itemId, quantity: Math.min(MAX_QUANTITY, quantity), note: '' },
  ]
}

export function setNote(lines: readonly CartLine[], lineId: string, note: string): CartLine[] {
  return lines.map((line) =>
    line.id === lineId ? { ...line, note: note.slice(0, MAX_NOTE_LENGTH) } : line,
  )
}

export function removeLine(lines: readonly CartLine[], lineId: string): CartLine[] {
  return lines.filter((line) => line.id !== lineId)
}

export function resolveLines(
  lines: readonly CartLine[],
  items: readonly MenuItem[],
): ResolvedLine[] {
  const byId = new Map(items.map((item) => [item.id, item]))
  return lines.flatMap((line) => {
    const item = byId.get(line.itemId)
    return item ? [{ line, item, subtotal: item.price * line.quantity }] : []
  })
}

export function cartTotal(lines: readonly ResolvedLine[]): number {
  return lines.reduce((sum, resolved) => sum + resolved.subtotal, 0)
}

export function cartItemCount(lines: readonly ResolvedLine[]): number {
  return lines.reduce((sum, resolved) => sum + resolved.line.quantity, 0)
}
export function stepQuantity(current: number, delta: number): number {
  return Math.min(MAX_QUANTITY, Math.max(1, current + delta))
}
