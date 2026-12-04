import { ALLERGEN_KEYS, type AllergenKey } from '../data/allergens'
import type { AllergyDeclaration } from '../data/types'

export const STORAGE_KEY = 'menu-qr:allergy-declaration'

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

function isAllergenKey(value: unknown): value is AllergenKey {
  return typeof value === 'string' && (ALLERGEN_KEYS as readonly string[]).includes(value)
}

// Anything invalid becomes null, which makes the app ask again (fail safe)
export function parseDeclaration(raw: string | null): AllergyDeclaration | null {
  if (raw === null) return null
  try {
    const data: unknown = JSON.parse(raw)
    if (typeof data !== 'object' || data === null) return null
    const { allergens, otherRestrictions } = data as Record<string, unknown>
    if (!Array.isArray(allergens) || !allergens.every(isAllergenKey)) return null
    if (typeof otherRestrictions !== 'string') return null
    return { allergens, otherRestrictions }
  } catch {
    return null
  }
}

export function loadDeclaration(storage: StorageLike | null): AllergyDeclaration | null {
  if (storage === null) return null
  try {
    return parseDeclaration(storage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

export function saveDeclaration(
  storage: StorageLike | null,
  declaration: AllergyDeclaration,
): boolean {
  if (storage === null) return false
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(declaration))
    return true
  } catch {
    return false
  }
}
