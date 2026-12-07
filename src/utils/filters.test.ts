import { describe, expect, it } from 'vitest'
import { menu as realMenu } from '../data/catalog'
import type { MenuItem } from '../data/types'
import {
  EMPTY_FILTERS,
  filterItems,
  hasActiveFilters,
  matchesDietary,
  normalizeText,
  setQuery,
  toggleDietaryFilter,
} from './filters'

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

const items: MenuItem[] = [
  dish({
    id: 'pipian',
    name: 'Empanadas de pipián',
    description: 'Maíz relleno de papa, con ají de maní.',
    dietary: ['vegan', 'gluten_free'],
    allergens: ['peanuts'],
  }),
  dish({
    id: 'ajiaco',
    name: 'Ajiaco santafereño',
    description: 'Sopa de tres papas con pollo y alcaparras.',
    dietary: ['gluten_free'],
    allergens: ['milk'],
  }),
  dish({
    id: 'tres-leches',
    name: 'Torta de tres leches',
    description: 'Bizcocho bañado en leche con crema.',
    dietary: ['vegetarian'],
    allergens: ['gluten', 'milk', 'eggs'],
  }),
  dish({
    id: 'lulo',
    name: 'Jugo de lulo',
    description: 'Pulpa natural de lulo.',
    dietary: ['vegan', 'gluten_free'],
    available: false,
  }),
  dish({
    id: 'bandeja',
    name: 'Bandeja paisa',
    description: 'Fríjoles, chicharrón y arroz.',
  }),
]

const ids = (list: MenuItem[]) => list.map((item) => item.id)

describe('normalizeText', () => {
  it('lowercases the text', () => {
    expect(normalizeText('AJIACO')).toBe('ajiaco')
  })

  it('removes accents', () => {
    expect(normalizeText('Pipián')).toBe('pipian')
  })

  it('treats ñ as n', () => {
    expect(normalizeText('Piña')).toBe('pina')
  })

  it('trims the text', () => {
    expect(normalizeText('  hola ')).toBe('hola')
  })

  it('handles the empty string', () => {
    expect(normalizeText('')).toBe('')
  })
})

describe('setQuery', () => {
  it('sets the query and keeps the dietary filters', () => {
    expect(setQuery({ query: '', dietary: ['vegan'] }, 'sopa')).toEqual({
      query: 'sopa',
      dietary: ['vegan'],
    })
  })

  it('keeps trailing spaces so the diner can keep typing', () => {
    expect(setQuery(EMPTY_FILTERS, 'sopa ').query).toBe('sopa ')
  })
})

describe('toggleDietaryFilter', () => {
  it('adds a filter', () => {
    expect(toggleDietaryFilter(EMPTY_FILTERS, 'vegan').dietary).toEqual(['vegan'])
  })

  it('removes the filter when toggled again', () => {
    const once = toggleDietaryFilter(EMPTY_FILTERS, 'vegan')
    expect(toggleDietaryFilter(once, 'vegan').dietary).toEqual([])
  })

  it('keeps the canonical order regardless of click order', () => {
    let filters = toggleDietaryFilter(EMPTY_FILTERS, 'gluten_free')
    filters = toggleDietaryFilter(filters, 'vegan')
    expect(filters.dietary).toEqual(['vegan', 'gluten_free'])
  })

  it('keeps the query', () => {
    expect(toggleDietaryFilter({ query: 'sopa', dietary: [] }, 'vegan').query).toBe('sopa')
  })

  it('does not modify the previous filters', () => {
    const before = toggleDietaryFilter(EMPTY_FILTERS, 'vegan')
    toggleDietaryFilter(before, 'gluten_free')
    expect(before.dietary).toEqual(['vegan'])
  })
})

describe('hasActiveFilters', () => {
  it('is false for the empty filters', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false)
  })

  it('is false when the query is only spaces', () => {
    expect(hasActiveFilters({ query: '   ', dietary: [] })).toBe(false)
  })

  it('is true with a query', () => {
    expect(hasActiveFilters({ query: 'sopa', dietary: [] })).toBe(true)
  })

  it('is true with a dietary filter', () => {
    expect(hasActiveFilters({ query: '', dietary: ['vegan'] })).toBe(true)
  })
})

describe('matchesDietary', () => {
  it('matches a dish that has the tag', () => {
    expect(matchesDietary(dish({ dietary: ['gluten_free'] }), 'gluten_free')).toBe(true)
  })

  it('does not match a dish without the tag', () => {
    expect(matchesDietary(dish({ dietary: ['gluten_free'] }), 'vegan')).toBe(false)
  })

  it('lets vegan dishes match the vegetarian filter', () => {
    expect(matchesDietary(dish({ dietary: ['vegan'] }), 'vegetarian')).toBe(true)
  })

  it('does not let vegetarian dishes match the vegan filter', () => {
    expect(matchesDietary(dish({ dietary: ['vegetarian'] }), 'vegan')).toBe(false)
  })

  it('does not match untagged dishes', () => {
    expect(matchesDietary(dish({ dietary: [] }), 'vegetarian')).toBe(false)
  })
})

describe('filterItems: search', () => {
  it('returns every dish, in order, with empty filters', () => {
    expect(ids(filterItems(items, EMPTY_FILTERS))).toEqual([
      'pipian',
      'ajiaco',
      'tres-leches',
      'lulo',
      'bandeja',
    ])
  })

  it('ignores case', () => {
    expect(ids(filterItems(items, setQuery(EMPTY_FILTERS, 'AJIACO')))).toEqual(['ajiaco'])
  })

  it('ignores accents in the dish name', () => {
    expect(ids(filterItems(items, setQuery(EMPTY_FILTERS, 'pipian')))).toEqual(['pipian'])
  })

  it('ignores accents in the description', () => {
    expect(ids(filterItems(items, setQuery(EMPTY_FILTERS, 'frijoles')))).toEqual(['bandeja'])
  })

  it('searches the description', () => {
    expect(ids(filterItems(items, setQuery(EMPTY_FILTERS, 'alcaparras')))).toEqual(['ajiaco'])
  })

  it('requires every word, in any order', () => {
    expect(ids(filterItems(items, setQuery(EMPTY_FILTERS, 'leches tres')))).toEqual(['tres-leches'])
    expect(ids(filterItems(items, setQuery(EMPTY_FILTERS, 'tres papas')))).toEqual(['ajiaco'])
  })

  it('matches words across the name and the description', () => {
    expect(ids(filterItems(items, setQuery(EMPTY_FILTERS, 'torta crema')))).toEqual(['tres-leches'])
  })

  it('ignores extra spaces', () => {
    expect(ids(filterItems(items, setQuery(EMPTY_FILTERS, '  tres   leches  ')))).toEqual([
      'tres-leches',
    ])
  })

  it('treats a query of only spaces as no search', () => {
    expect(filterItems(items, setQuery(EMPTY_FILTERS, '   '))).toHaveLength(items.length)
  })

  it('returns an empty list when nothing matches', () => {
    expect(filterItems(items, setQuery(EMPTY_FILTERS, 'pizza'))).toEqual([])
  })
})

describe('filterItems: dietary filters', () => {
  it('filters by vegan', () => {
    expect(ids(filterItems(items, toggleDietaryFilter(EMPTY_FILTERS, 'vegan')))).toEqual([
      'pipian',
      'lulo',
    ])
  })

  it('shows vegetarian and vegan dishes for the vegetarian filter', () => {
    expect(ids(filterItems(items, toggleDietaryFilter(EMPTY_FILTERS, 'vegetarian')))).toEqual([
      'pipian',
      'tres-leches',
      'lulo',
    ])
  })

  it('filters by gluten free', () => {
    expect(ids(filterItems(items, toggleDietaryFilter(EMPTY_FILTERS, 'gluten_free')))).toEqual([
      'pipian',
      'ajiaco',
      'lulo',
    ])
  })

  it('requires every active filter at the same time', () => {
    let filters = toggleDietaryFilter(EMPTY_FILTERS, 'vegan')
    filters = toggleDietaryFilter(filters, 'gluten_free')
    expect(ids(filterItems(items, filters))).toEqual(['pipian', 'lulo'])
  })

  it('combines search and filters', () => {
    const vegan = toggleDietaryFilter(EMPTY_FILTERS, 'vegan')
    expect(ids(filterItems(items, setQuery(vegan, 'jugo')))).toEqual(['lulo'])
    expect(filterItems(items, setQuery(vegan, 'ajiaco'))).toEqual([])
  })

  it('keeps unavailable dishes so they can be shown as sold out', () => {
    const vegan = toggleDietaryFilter(EMPTY_FILTERS, 'vegan')
    expect(filterItems(items, vegan).some((item) => !item.available)).toBe(true)
  })
})

describe('filterItems: safety and purity', () => {
  it('never hides a dish because of its allergens', () => {
    const result = filterItems(items, setQuery(EMPTY_FILTERS, 'leche'))
    expect(ids(result)).toEqual(['tres-leches'])
    expect(result[0].allergens).toEqual(['gluten', 'milk', 'eggs'])
  })

  it('does not modify the list it receives', () => {
    const before = items.map((item) => item.id)
    filterItems(items, setQuery(EMPTY_FILTERS, 'ajiaco'))
    expect(ids(items)).toEqual(before)
  })
})

describe('filterItems with the real menu', () => {
  it('the vegan filter returns exactly the vegan dishes', () => {
    const result = filterItems(realMenu.items, toggleDietaryFilter(EMPTY_FILTERS, 'vegan'))
    const expected = realMenu.items.filter((item) => item.dietary.includes('vegan'))
    expect(result.length).toBeGreaterThan(0)
    expect(ids(result)).toEqual(ids(expected))
  })

  it('the vegetarian filter returns vegetarian and vegan dishes', () => {
    const result = filterItems(realMenu.items, toggleDietaryFilter(EMPTY_FILTERS, 'vegetarian'))
    const expected = realMenu.items.filter(
      (item) => item.dietary.includes('vegetarian') || item.dietary.includes('vegan'),
    )
    expect(ids(result)).toEqual(ids(expected))
  })

  it('finds a dish with an unaccented search', () => {
    const result = filterItems(realMenu.items, setQuery(EMPTY_FILTERS, 'pipian'))
    expect(ids(result)).toContain('empanadas-pipian')
  })

  it('keeps a dish with allergens visible when it matches', () => {
    const result = filterItems(realMenu.items, setQuery(EMPTY_FILTERS, 'mariscos'))
    expect(ids(result)).toContain('cazuela-mariscos')
  })
})
