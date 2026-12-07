import { describe, expect, it } from 'vitest'
import type { CartLine, MenuItem } from '../data/types'
import { stepQuantity } from './cart'
import {
  MAX_NOTE_LENGTH,
  MAX_QUANTITY,
  addToCart,
  cartItemCount,
  cartTotal,
  changeQuantity,
  removeLine,
  resolveLines,
  setNote,
} from './cart'

function line(overrides: Partial<CartLine> = {}): CartLine {
  return { id: 'l1', itemId: 'a', quantity: 1, note: '', ...overrides }
}

function dish(id: string, price: number): MenuItem {
  return {
    id,
    name: id,
    description: '',
    price,
    category: 'x',
    image: '',
    dietary: [],
    allergens: [],
    available: true,
  }
}

describe('addToCart', () => {
  it('adds a new line with quantity 1 and an empty note', () => {
    expect(addToCart([], 'a')).toEqual([{ id: 'l1', itemId: 'a', quantity: 1, note: '' }])
  })

  it('increases the quantity when the dish is already in the cart without a note', () => {
    expect(addToCart([line()], 'a')).toEqual([line({ quantity: 2 })])
  })

  it('creates a separate line when the existing line of that dish has a note', () => {
    const lines = [line({ note: 'sin cebolla' })]
    expect(addToCart(lines, 'a')).toEqual([
      line({ note: 'sin cebolla' }),
      { id: 'l2', itemId: 'a', quantity: 1, note: '' },
    ])
  })

  it('gives every new line a different id', () => {
    const lines = addToCart(addToCart([], 'a'), 'b')
    expect(lines.map((item) => item.id)).toEqual(['l1', 'l2'])
  })

  it('does not reuse an id that is still in use after a removal', () => {
    const lines = [line({ id: 'l1' }), line({ id: 'l3', itemId: 'b' })]
    expect(addToCart(lines, 'c').map((item) => item.id)).toEqual(['l1', 'l3', 'l4'])
  })

  it('never goes above the maximum quantity', () => {
    const lines = [line({ quantity: MAX_QUANTITY })]
    expect(addToCart(lines, 'a')).toEqual([line({ quantity: MAX_QUANTITY })])
  })

  it('does not modify the original list', () => {
    const lines = [line()]
    addToCart(lines, 'a')
    expect(lines).toEqual([line()])
  })
})

describe('changeQuantity', () => {
  it('increases the quantity', () => {
    expect(changeQuantity([line()], 'l1', 1)).toEqual([line({ quantity: 2 })])
  })

  it('decreases the quantity', () => {
    expect(changeQuantity([line({ quantity: 2 })], 'l1', -1)).toEqual([line({ quantity: 1 })])
  })

  it('removes the line when the quantity reaches zero', () => {
    expect(changeQuantity([line()], 'l1', -1)).toEqual([])
  })

  it('never goes above the maximum quantity', () => {
    const lines = [line({ quantity: MAX_QUANTITY })]
    expect(changeQuantity(lines, 'l1', 1)).toEqual(lines)
  })

  it('only changes the requested line', () => {
    const lines = [line({ id: 'l1' }), line({ id: 'l2', itemId: 'b' })]
    expect(changeQuantity(lines, 'l2', 1)).toEqual([
      line({ id: 'l1' }),
      line({ id: 'l2', itemId: 'b', quantity: 2 }),
    ])
  })

  it('leaves the cart unchanged when the line does not exist', () => {
    expect(changeQuantity([line()], 'zzz', 1)).toEqual([line()])
  })
})

describe('setNote', () => {
  it('sets the note on the requested line only', () => {
    const lines = [line({ id: 'l1' }), line({ id: 'l2', itemId: 'b' })]
    expect(setNote(lines, 'l2', 'sin sal').map((item) => item.note)).toEqual(['', 'sin sal'])
  })

  it('cuts the note to the maximum length', () => {
    const result = setNote([line()], 'l1', 'x'.repeat(MAX_NOTE_LENGTH + 50))
    expect(result.map((item) => item.note.length)).toEqual([MAX_NOTE_LENGTH])
  })

  it('keeps spaces so the diner can keep typing', () => {
    expect(setNote([line()], 'l1', 'sin ').map((item) => item.note)).toEqual(['sin '])
  })
})

describe('removeLine', () => {
  it('removes only the requested line', () => {
    const lines = [line({ id: 'l1' }), line({ id: 'l2', itemId: 'b' })]
    expect(removeLine(lines, 'l1').map((item) => item.id)).toEqual(['l2'])
  })
})

describe('resolveLines', () => {
  const items = [dish('a', 14000), dish('b', 32000)]

  it('computes the subtotal of each line', () => {
    expect(resolveLines([line({ quantity: 3 })], items).map((r) => r.subtotal)).toEqual([42000])
  })

  it('drops lines whose dish no longer exists', () => {
    expect(resolveLines([line({ itemId: 'zzz' })], items)).toEqual([])
  })

  it('keeps the order of the lines', () => {
    const lines = [line({ id: 'l1', itemId: 'b' }), line({ id: 'l2', itemId: 'a' })]
    expect(resolveLines(lines, items).map((r) => r.line.id)).toEqual(['l1', 'l2'])
  })
})

describe('cartTotal and cartItemCount', () => {
  const items = [
    dish('empanadas', 14000),
    dish('ajiaco', 32000),
    dish('tres-leches', 16000),
    dish('limonada', 12000),
  ]

  it('adds up the order total', () => {
    const lines = items.map((item, index) => line({ id: `l${index + 1}`, itemId: item.id }))
    expect(cartTotal(resolveLines(lines, items))).toBe(74000)
  })

  it('counts both lines when the same dish appears twice', () => {
    const lines = [
      line({ id: 'l1', itemId: 'empanadas', quantity: 1, note: 'sin ají' }),
      line({ id: 'l2', itemId: 'empanadas', quantity: 2 }),
    ]
    expect(cartTotal(resolveLines(lines, items))).toBe(42000)
  })

  it('is zero for an empty cart', () => {
    expect(cartTotal([])).toBe(0)
    expect(cartItemCount([])).toBe(0)
  })

  it('counts the units of every line', () => {
    const lines = [
      line({ id: 'l1', itemId: 'empanadas', quantity: 1 }),
      line({ id: 'l2', itemId: 'ajiaco', quantity: 2 }),
      line({ id: 'l3', itemId: 'limonada', quantity: 1 }),
    ]
    expect(cartItemCount(resolveLines(lines, items))).toBe(4)
  })
})
describe('addToCart with a quantity', () => {
  it('adds a new line with the requested quantity', () => {
    expect(addToCart([], 'a', 3)).toEqual([{ id: 'l1', itemId: 'a', quantity: 3, note: '' }])
  })

  it('adds the quantity to an existing line without a note', () => {
    expect(addToCart([line({ quantity: 2 })], 'a', 3)).toEqual([line({ quantity: 5 })])
  })

  it('creates a separate line when the existing line has a note', () => {
    const lines = [line({ note: 'sin ají' })]
    expect(addToCart(lines, 'a', 2)).toEqual([
      line({ note: 'sin ají' }),
      { id: 'l2', itemId: 'a', quantity: 2, note: '' },
    ])
  })

  it('caps a new line at the maximum quantity', () => {
    expect(addToCart([], 'a', MAX_QUANTITY + 5)[0].quantity).toBe(MAX_QUANTITY)
  })

  it('caps the sum with an existing line at the maximum quantity', () => {
    expect(addToCart([line({ quantity: MAX_QUANTITY - 1 })], 'a', 5)[0].quantity).toBe(MAX_QUANTITY)
  })

  it.each([0, -1, 1.5, Number.NaN])('ignores the invalid quantity %s', (quantity) => {
    expect(addToCart([line()], 'a', quantity)).toEqual([line()])
  })
})

describe('stepQuantity', () => {
  it('increases the quantity', () => {
    expect(stepQuantity(1, 1)).toBe(2)
  })

  it('decreases the quantity', () => {
    expect(stepQuantity(3, -1)).toBe(2)
  })

  it('never goes below one', () => {
    expect(stepQuantity(1, -1)).toBe(1)
  })

  it('never goes above the maximum', () => {
    expect(stepQuantity(MAX_QUANTITY, 1)).toBe(MAX_QUANTITY)
  })
})
