import { DIETARY_KEYS, type DietaryKey } from '../data/dietary'
import type { MenuItem } from '../data/types'

export interface MenuFilters {
  query: string
  dietary: DietaryKey[]
}

export const EMPTY_FILTERS: MenuFilters = { query: '', dietary: [] }

// Lowercase and without accents, so "Pipián" and "pipian" are the same text
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function setQuery(filters: MenuFilters, query: string): MenuFilters {
  return { ...filters, query }
}

export function toggleDietaryFilter(filters: MenuFilters, key: DietaryKey): MenuFilters {
  const next = new Set(filters.dietary)
  if (next.has(key)) {
    next.delete(key)
  } else {
    next.add(key)
  }
  return { ...filters, dietary: DIETARY_KEYS.filter((candidate) => next.has(candidate)) }
}

export function hasActiveFilters(filters: MenuFilters): boolean {
  return normalizeText(filters.query) !== '' || filters.dietary.length > 0
}

// A vegan dish is also vegetarian, but menu.json only tags it as "vegan"
export function matchesDietary(item: MenuItem, key: DietaryKey): boolean {
  if (key === 'vegetarian') {
    return item.dietary.includes('vegetarian') || item.dietary.includes('vegan')
  }
  return item.dietary.includes(key)
}

// Deliberately has no allergy input: an allergy must never hide a dish (ADR-0003)
export function filterItems(items: readonly MenuItem[], filters: MenuFilters): MenuItem[] {
  const words = normalizeText(filters.query).split(/\s+/).filter(Boolean)
  return items.filter((item) => {
    const text = normalizeText(`${item.name} ${item.description}`)
    return (
      words.every((word) => text.includes(word)) &&
      filters.dietary.every((key) => matchesDietary(item, key))
    )
  })
}
