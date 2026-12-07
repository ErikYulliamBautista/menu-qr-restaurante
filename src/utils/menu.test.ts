import { describe, expect, it } from 'vitest'
import { menu as realMenu } from '../data/catalog'
import type { Menu, MenuItem } from '../data/types'
import { formatPrice, getDishState, groupByCategory } from './menu'
import { describeAllergens } from './menu'

function dish(overrides: Partial<MenuItem>): MenuItem {
  return {
    id: 'dish',
    name: 'Plato',
    description: '',
    price: 1000,
    category: 'a',
    image: '',
    dietary: [],
    allergens: [],
    available: true,
    ...overrides,
  }
}

const menu: Menu = {
  categories: [
    { id: 'a', name: 'A' },
    { id: 'b', name: 'B' },
    { id: 'c', name: 'C' },
  ],
  items: [
    dish({ id: 'b1', category: 'b' }),
    dish({ id: 'a1', category: 'a' }),
    dish({ id: 'b2', category: 'b', available: false }),
  ],
}

describe('groupByCategory', () => {
  it('follows the order of the categories, not the order of the dishes', () => {
    expect(groupByCategory(menu).map((group) => group.category.id)).toEqual(['a', 'b'])
  })

  it('omits categories without dishes', () => {
    expect(groupByCategory(menu).some((group) => group.category.id === 'c')).toBe(false)
  })

  it('keeps the dish order inside each category', () => {
    const groupB = groupByCategory(menu).find((group) => group.category.id === 'b')
    expect(groupB?.items.map((item) => item.id)).toEqual(['b1', 'b2'])
  })

  it('keeps unavailable dishes so they can be shown as sold out', () => {
    const groupB = groupByCategory(menu).find((group) => group.category.id === 'b')
    expect(groupB?.items.some((item) => !item.available)).toBe(true)
  })

  it('shows every dish of the real menu exactly once', () => {
    const shown = groupByCategory(realMenu).flatMap((group) => group.items.map((item) => item.id))
    expect([...shown].sort()).toEqual(realMenu.items.map((item) => item.id).sort())
  })
})

describe('getDishState', () => {
  it('lets the diner add a dish with no conflict', () => {
    expect(getDishState(dish({ allergens: ['gluten'] }), ['milk'])).toEqual({
      conflicts: [],
      action: 'add',
    })
  })

  it('lets the diner add any available dish when no allergens were declared', () => {
    expect(getDishState(dish({ allergens: ['milk'] }), []).action).toBe('add')
  })

  it('asks to consult the staff when there is a conflict', () => {
    expect(getDishState(dish({ allergens: ['milk', 'eggs'] }), ['milk'])).toEqual({
      conflicts: ['milk'],
      action: 'consult-staff',
    })
  })

  it('lists every allergen in conflict', () => {
    const state = getDishState(dish({ allergens: ['crustaceans', 'molluscs', 'fish'] }), [
      'fish',
      'crustaceans',
    ])
    expect(state.conflicts).toEqual(['crustaceans', 'fish'])
  })

  it('marks an unavailable dish as unavailable', () => {
    expect(getDishState(dish({ available: false }), []).action).toBe('unavailable')
  })

  it('keeps the conflicts of an unavailable dish so the warning is still shown', () => {
    expect(getDishState(dish({ available: false, allergens: ['milk'] }), ['milk'])).toEqual({
      conflicts: ['milk'],
      action: 'unavailable',
    })
  })
})

describe('formatPrice', () => {
  it('formats thousands with a dot', () => {
    expect(formatPrice(14000)).toBe('$14.000')
  })

  it('does not add a separator below one thousand', () => {
    expect(formatPrice(900)).toBe('$900')
  })

  it('formats thousands in the 4 digit case', () => {
    expect(formatPrice(9000)).toBe('$9.000')
  })

  it('formats millions', () => {
    expect(formatPrice(1250000)).toBe('$1.250.000')
  })
})
describe('describeAllergens', () => {
  it('returns an empty list for a dish without allergens', () => {
    expect(describeAllergens(dish({ allergens: [] }), ['milk'])).toEqual([])
  })

  it('marks the allergens that conflict with the declaration', () => {
    expect(describeAllergens(dish({ allergens: ['gluten', 'milk'] }), ['milk'])).toEqual([
      { key: 'milk', conflict: true },
      { key: 'gluten', conflict: false },
    ])
  })

  it('puts conflicts first and keeps the dish order inside each group', () => {
    const item = dish({ allergens: ['gluten', 'milk', 'eggs', 'fish'] })
    expect(describeAllergens(item, ['fish', 'milk']).map((info) => info.key)).toEqual([
      'milk',
      'fish',
      'gluten',
      'eggs',
    ])
  })

  it('marks nothing when no allergens were declared', () => {
    const result = describeAllergens(dish({ allergens: ['milk', 'eggs'] }), [])
    expect(result.every((info) => !info.conflict)).toBe(true)
    expect(result).toHaveLength(2)
  })

  it('does not return duplicates', () => {
    expect(describeAllergens(dish({ allergens: ['milk', 'milk'] }), ['milk'])).toEqual([
      { key: 'milk', conflict: true },
    ])
  })

  it('lists every allergen of the real seafood stew', () => {
    const stew = realMenu.items.find((item) => item.id === 'cazuela-mariscos')
    expect(stew).toBeDefined()
    expect(describeAllergens(stew!, ['crustaceans']).map((info) => info.key)).toEqual([
      'crustaceans',
      'molluscs',
      'fish',
    ])
  })
})
