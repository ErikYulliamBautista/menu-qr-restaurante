import { useEffect, useState } from 'react'
import type { CartLine } from '../data/types'
import { addToCart, changeQuantity, removeLine, setNote } from '../utils/cart'
import { loadCart, saveCart } from '../utils/cartStorage'

export function useCart(storage: Storage | null, orderableItemIds: readonly string[]) {
  const [lines, setLines] = useState<CartLine[]>(() => loadCart(storage, orderableItemIds))

  useEffect(() => {
    saveCart(storage, lines)
  }, [storage, lines])

  return {
    lines,
    add: (itemId: string, quantity = 1) =>
      setLines((current) => addToCart(current, itemId, quantity)),
    changeQuantity: (lineId: string, delta: number) =>
      setLines((current) => changeQuantity(current, lineId, delta)),
    setNote: (lineId: string, note: string) =>
      setLines((current) => setNote(current, lineId, note)),
    remove: (lineId: string) => setLines((current) => removeLine(current, lineId)),
    clear: () => setLines([]),
  }
}
