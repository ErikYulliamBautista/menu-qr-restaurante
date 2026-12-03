import { describe, expect, it } from 'vitest'
import menu from '../data/menu.json'
import { findAllergenConflicts, hasAllergenConflict } from './allergies'

describe('findAllergenConflicts', () => {
  it('returns an empty list when the diner declared no allergens', () => {
    expect(findAllergenConflicts(['milk', 'eggs'], [])).toEqual([])
  })

  it('returns an empty list when the dish has no allergens', () => {
    expect(findAllergenConflicts([], ['milk'])).toEqual([])
  })

  it('returns an empty list when there is no overlap', () => {
    expect(findAllergenConflicts(['gluten'], ['peanuts', 'milk'])).toEqual([])
  })

  it('returns the shared allergen when there is one conflict', () => {
    expect(findAllergenConflicts(['gluten', 'milk', 'eggs'], ['milk'])).toEqual(['milk'])
  })

  it('returns every shared allergen when there are several conflicts', () => {
    expect(
      findAllergenConflicts(['crustaceans', 'molluscs', 'fish'], ['fish', 'crustaceans', 'milk']),
    ).toEqual(['crustaceans', 'fish'])
  })

  it('ignores declared allergens that the dish does not contain', () => {
    expect(findAllergenConflicts(['milk'], ['milk', 'peanuts', 'sesame'])).toEqual(['milk'])
  })

  it('does not return duplicates when a dish lists an allergen twice', () => {
    expect(findAllergenConflicts(['milk', 'milk'], ['milk'])).toEqual(['milk'])
  })

  it('keeps the order in which the dish lists its allergens', () => {
    expect(findAllergenConflicts(['eggs', 'gluten', 'milk'], ['milk', 'gluten'])).toEqual([
      'gluten',
      'milk',
    ])
  })

  it('does not modify its inputs', () => {
    const dish = ['milk', 'eggs']
    const declared = ['eggs']
    findAllergenConflicts(dish, declared)
    expect(dish).toEqual(['milk', 'eggs'])
    expect(declared).toEqual(['eggs'])
  })

  it('works with the real menu: the seafood stew against a shellfish allergy', () => {
    const stew = menu.items.find((item) => item.id === 'cazuela-mariscos')
    expect(stew).toBeDefined()
    expect(findAllergenConflicts(stew!.allergens, ['crustaceans'])).toEqual(['crustaceans'])
  })
})

describe('hasAllergenConflict', () => {
  it('is true when at least one allergen is shared', () => {
    expect(hasAllergenConflict(['milk', 'eggs'], ['eggs'])).toBe(true)
  })

  it('is false when nothing is shared', () => {
    expect(hasAllergenConflict(['milk'], ['peanuts'])).toBe(false)
  })

  it('is false when the diner declared no allergens', () => {
    expect(hasAllergenConflict(['milk'], [])).toBe(false)
  })
})
