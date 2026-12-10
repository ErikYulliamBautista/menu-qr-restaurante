import { describe, expect, it } from 'vitest'
import { menu as realMenu } from '../data/catalog'
import type { CartLine, MenuItem } from '../data/types'
import { removeLine, resolveLines } from './cart'
import { canSubmitOrder, findCartConflicts } from './cartConflicts'

function dish(id: string, allergens: string[] = []): MenuItem {
  return {
    id,
    name: id,
    description: '',
    price: 1000,
    category: 'x',
    image: '',
    dietary: [],
    allergens,
    available: true,
  }
}

function line(id: string, itemId: string, quantity = 1): CartLine {
  return { id, itemId, quantity, note: '' }
}

const items = [
  dish('empanadas', ['peanuts']),
  dish('ajiaco', ['milk']),
  dish('tres-leches', ['gluten', 'milk', 'eggs']),
  dish('cazuela', ['crustaceans', 'molluscs', 'fish']),
  dish('limonada'),
]

const resolve = (lines: CartLine[]) => resolveLines(lines, items)
const summary = (lines: ReturnType<typeof findCartConflicts>) =>
  lines.map((entry) => ({ line: entry.line.id, conflicts: entry.conflicts }))

describe('findCartConflicts', () => {
  it('returns nothing for an empty cart', () => {
    expect(findCartConflicts([], ['milk'])).toEqual([])
  })

  it('returns nothing when no allergens were declared', () => {
    expect(findCartConflicts(resolve([line('l1', 'ajiaco')]), [])).toEqual([])
  })

  it('returns nothing when no dish shares an allergen', () => {
    const lines = resolve([line('l1', 'empanadas'), line('l2', 'limonada')])
    expect(findCartConflicts(lines, ['milk'])).toEqual([])
  })

  it('reports a conflicting line with the dish and the shared allergens', () => {
    const [conflict] = findCartConflicts(resolve([line('l1', 'ajiaco')]), ['milk'])
    expect(conflict.line.id).toBe('l1')
    expect(conflict.item.id).toBe('ajiaco')
    expect(conflict.conflicts).toEqual(['milk'])
  })

  it('lists every allergen in conflict, not only the first', () => {
    const lines = resolve([line('l1', 'cazuela')])
    expect(summary(findCartConflicts(lines, ['fish', 'crustaceans', 'milk']))).toEqual([
      { line: 'l1', conflicts: ['crustaceans', 'fish'] },
    ])
  })

  it('reports only the lines in conflict and keeps the cart order', () => {
    const lines = resolve([line('l1', 'tres-leches'), line('l2', 'limonada'), line('l3', 'ajiaco')])
    expect(summary(findCartConflicts(lines, ['milk']))).toEqual([
      { line: 'l1', conflicts: ['milk'] },
      { line: 'l3', conflicts: ['milk'] },
    ])
  })

  it('reports both lines when the same dish appears twice', () => {
    const lines = resolve([line('l1', 'ajiaco'), line('l2', 'ajiaco', 2)])
    expect(summary(findCartConflicts(lines, ['milk'])).map((entry) => entry.line)).toEqual([
      'l1',
      'l2',
    ])
  })

  it('finds a conflict that appears when the declaration changes', () => {
    const lines = resolve([line('l1', 'ajiaco')])
    expect(findCartConflicts(lines, [])).toEqual([])
    expect(findCartConflicts(lines, ['milk'])).toHaveLength(1)
  })

  it('clears the conflict when the diner removes the dish', () => {
    const lines = [line('l1', 'ajiaco'), line('l2', 'limonada')]
    expect(findCartConflicts(resolve(lines), ['milk'])).toHaveLength(1)
    expect(findCartConflicts(resolve(removeLine(lines, 'l1')), ['milk'])).toEqual([])
  })

  it('does not modify the lines it receives', () => {
    const lines = resolve([line('l1', 'ajiaco')])
    const before = JSON.stringify(lines)
    findCartConflicts(lines, ['milk'])
    expect(JSON.stringify(lines)).toBe(before)
  })

  it('works with the real menu: milk against the soup, the cake and a lemonade', () => {
    const lines = resolveLines(
      [line('l1', 'ajiaco-santafereno'), line('l2', 'tres-leches'), line('l3', 'limonada-coco')],
      realMenu.items,
    )
    expect(findCartConflicts(lines, ['milk']).map((entry) => entry.item.id)).toEqual([
      'ajiaco-santafereno',
      'tres-leches',
    ])
  })
})

describe('canSubmitOrder', () => {
  it('is false for an empty cart', () => {
    expect(canSubmitOrder([], [])).toBe(false)
  })

  it('is true when the cart has dishes and no conflicts', () => {
    expect(canSubmitOrder(resolve([line('l1', 'empanadas')]), ['milk'])).toBe(true)
  })

  it('is false while any line is in conflict', () => {
    const lines = resolve([line('l1', 'empanadas'), line('l2', 'ajiaco')])
    expect(canSubmitOrder(lines, ['milk'])).toBe(false)
  })

  it('becomes true after the conflicting dish is removed', () => {
    const lines = [line('l1', 'empanadas'), line('l2', 'ajiaco')]
    expect(canSubmitOrder(resolve(removeLine(lines, 'l2')), ['milk'])).toBe(true)
  })

  it('is false again if the declaration changes to include another dish allergen', () => {
    const lines = resolve([line('l1', 'empanadas')])
    expect(canSubmitOrder(lines, ['milk'])).toBe(true)
    expect(canSubmitOrder(lines, ['peanuts'])).toBe(false)
  })
})
