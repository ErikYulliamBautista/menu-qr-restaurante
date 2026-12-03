import { describe, expect, it } from 'vitest'
import { ALLERGEN_KEYS } from './allergens'
import { DIETARY_KEYS } from './dietary'
import rawMenu from './menu.json'
import type { Menu, MenuItem } from './types'

// Lo tipamos como Menu para que TypeScript conozca la forma de los datos
const menu: Menu = rawMenu

const ANIMAL_ALLERGENS = ['milk', 'eggs', 'fish', 'crustaceans', 'molluscs']
const SEAFOOD_ALLERGENS = ['fish', 'crustaceans', 'molluscs']

// Recorre los platos y devuelve un mensaje por cada plato que rompe la regla
function violations(check: (item: MenuItem) => string | null): string[] {
  return menu.items.map(check).filter((message): message is string => message !== null)
}

function duplicates(ids: string[]): string[] {
  return ids.filter((id, index) => ids.indexOf(id) !== index)
}

describe('menu.json schema rules', () => {
  it('rule 1: every dish category exists in categories', () => {
    const categoryIds = menu.categories.map((category) => category.id)
    const found = violations((item) =>
      categoryIds.includes(item.category)
        ? null
        : `${item.id}: unknown category "${item.category}"`,
    )
    expect(found).toEqual([])
  })

  it('rule 2: dish ids and category ids are unique', () => {
    expect(duplicates(menu.items.map((item) => item.id))).toEqual([])
    expect(duplicates(menu.categories.map((category) => category.id))).toEqual([])
  })

  it('rule 3: every allergen is one of the 14 valid keys', () => {
    const valid: string[] = [...ALLERGEN_KEYS]
    const found = violations((item) => {
      const invalid = item.allergens.filter((allergen) => !valid.includes(allergen))
      return invalid.length > 0 ? `${item.id}: invalid allergen key(s) ${invalid.join(', ')}` : null
    })
    expect(found).toEqual([])
  })

  it('rule 4: every dietary tag is valid', () => {
    const valid: string[] = [...DIETARY_KEYS]
    const found = violations((item) => {
      const invalid = item.dietary.filter((tag) => !valid.includes(tag))
      return invalid.length > 0 ? `${item.id}: invalid dietary tag(s) ${invalid.join(', ')}` : null
    })
    expect(found).toEqual([])
  })

  it('rule 5: gluten_free dishes do not list gluten', () => {
    const found = violations((item) =>
      item.dietary.includes('gluten_free') && item.allergens.includes('gluten')
        ? `${item.id}: is gluten_free but lists "gluten"`
        : null,
    )
    expect(found).toEqual([])
  })

  it('rule 6: vegan dishes have no animal-derived allergens', () => {
    const found = violations((item) => {
      const conflicts = item.allergens.filter((allergen) => ANIMAL_ALLERGENS.includes(allergen))
      return item.dietary.includes('vegan') && conflicts.length > 0
        ? `${item.id}: is vegan but lists ${conflicts.join(', ')}`
        : null
    })
    expect(found).toEqual([])
  })

  it('rule 7: vegetarian dishes have no fish or seafood allergens', () => {
    const found = violations((item) => {
      const conflicts = item.allergens.filter((allergen) => SEAFOOD_ALLERGENS.includes(allergen))
      return item.dietary.includes('vegetarian') && conflicts.length > 0
        ? `${item.id}: is vegetarian but lists ${conflicts.join(', ')}`
        : null
    })
    expect(found).toEqual([])
  })

  it('rule 8: price is an integer greater than zero', () => {
    const found = violations((item) =>
      Number.isInteger(item.price) && item.price > 0
        ? null
        : `${item.id}: invalid price ${item.price}`,
    )
    expect(found).toEqual([])
  })

  it('rule 9: allergens and dietary are present on every dish', () => {
    const found = violations((item) =>
      Array.isArray(item.allergens) && Array.isArray(item.dietary)
        ? null
        : `${item.id}: missing allergens or dietary array`,
    )
    expect(found).toEqual([])
  })

  it('defines exactly 14 allergens', () => {
    expect(ALLERGEN_KEYS).toHaveLength(14)
  })
})
