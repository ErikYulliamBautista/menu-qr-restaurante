import { ALLERGEN_KEYS, type AllergenKey } from '../data/allergens'
import type { AllergyDeclaration } from '../data/types'

export interface AllergySelection {
  noAllergies: boolean
  allergens: AllergenKey[]
}

export const EMPTY_SELECTION: AllergySelection = { noAllergies: false, allergens: [] }

// Always returns allergens in the canonical order of ALLERGEN_KEYS
function inCanonicalOrder(keys: Iterable<AllergenKey>): AllergenKey[] {
  const set = new Set(keys)
  return ALLERGEN_KEYS.filter((key) => set.has(key))
}

export function toggleAllergen(selection: AllergySelection, key: AllergenKey): AllergySelection {
  const next = new Set(selection.allergens)
  if (next.has(key)) {
    next.delete(key)
  } else {
    next.add(key)
  }
  return { noAllergies: false, allergens: inCanonicalOrder(next) }
}

export function toggleNoAllergies(selection: AllergySelection): AllergySelection {
  return selection.noAllergies ? EMPTY_SELECTION : { noAllergies: true, allergens: [] }
}

export function canContinue(selection: AllergySelection): boolean {
  return selection.noAllergies || selection.allergens.length > 0
}

export function buildDeclaration(
  selection: AllergySelection,
  otherRestrictions: string,
): AllergyDeclaration | null {
  if (!canContinue(selection)) return null
  return { allergens: selection.allergens, otherRestrictions: otherRestrictions.trim() }
}

export function selectionFromDeclaration(declaration: AllergyDeclaration): AllergySelection {
  return declaration.allergens.length === 0
    ? { noAllergies: true, allergens: [] }
    : { noAllergies: false, allergens: inCanonicalOrder(declaration.allergens) }
}
