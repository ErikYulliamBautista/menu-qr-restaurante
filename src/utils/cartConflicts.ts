import type { CartLine, MenuItem } from '../data/types'
import { findAllergenConflicts } from './allergies'
import type { ResolvedLine } from './cart'

export interface CartConflict {
  line: CartLine
  item: MenuItem
  conflicts: string[]
}

// Checks every cart line again against the declared allergens
export function findCartConflicts(
  lines: readonly ResolvedLine[],
  declaredAllergens: readonly string[],
): CartConflict[] {
  return lines.flatMap(({ line, item }) => {
    const conflicts = findAllergenConflicts(item.allergens, declaredAllergens)
    return conflicts.length > 0 ? [{ line, item, conflicts }] : []
  })
}

// The only place that decides if an order can be sent as far as allergies go
export function canSubmitOrder(
  lines: readonly ResolvedLine[],
  declaredAllergens: readonly string[],
): boolean {
  return lines.length > 0 && findCartConflicts(lines, declaredAllergens).length === 0
}
