import { describe, expect, it } from 'vitest'
import type { CartLine } from '../data/types'
import { MAX_NOTE_LENGTH, MAX_QUANTITY } from './cart'
import { CART_STORAGE_KEY, loadCart, parseCart, saveCart } from './cartStorage'

const validLine: CartLine = { id: 'l1', itemId: 'a', quantity: 2, note: 'sin sal' }
const orderable = ['a', 'b']

function createFakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value)
    },
  }
}

const blockedStorage = {
  getItem: () => {
    throw new Error('storage blocked')
  },
  setItem: () => {
    throw new Error('storage blocked')
  },
}

describe('parseCart', () => {
  it('returns an empty cart when nothing was stored', () => {
    expect(parseCart(null, orderable)).toEqual([])
  })

  it('returns an empty cart for text that is not valid JSON', () => {
    expect(parseCart('{broken', orderable)).toEqual([])
  })

  it('returns an empty cart when the value is not a list', () => {
    expect(parseCart('{"id":"l1"}', orderable)).toEqual([])
  })

  it('keeps valid lines', () => {
    expect(parseCart(JSON.stringify([validLine]), orderable)).toEqual([validLine])
  })

  it('drops lines of dishes that are not orderable anymore and keeps the rest', () => {
    const gone = { ...validLine, id: 'l2', itemId: 'zzz' }
    expect(parseCart(JSON.stringify([validLine, gone]), orderable)).toEqual([validLine])
  })

  it.each([0, -1, 1.5, MAX_QUANTITY + 1])(
    'rejects the whole cart when quantity is %s',
    (quantity) => {
      expect(parseCart(JSON.stringify([{ ...validLine, quantity }]), orderable)).toEqual([])
    },
  )

  it('rejects the whole cart when a line has no note field', () => {
    const withoutNote = { id: validLine.id, itemId: validLine.itemId, quantity: validLine.quantity }
    expect(parseCart(JSON.stringify([withoutNote]), orderable)).toEqual([])
  })

  it('rejects the whole cart when a note is too long', () => {
    const note = 'x'.repeat(MAX_NOTE_LENGTH + 1)
    expect(parseCart(JSON.stringify([{ ...validLine, note }]), orderable)).toEqual([])
  })

  it('rejects the whole cart when two lines share an id', () => {
    const duplicated = [validLine, { ...validLine, itemId: 'b' }]
    expect(parseCart(JSON.stringify(duplicated), orderable)).toEqual([])
  })
})

describe('saveCart and loadCart', () => {
  it('loads what was saved', () => {
    const storage = createFakeStorage()
    expect(saveCart(storage, [validLine])).toBe(true)
    expect(loadCart(storage, orderable)).toEqual([validLine])
  })

  it('returns an empty cart when nothing was saved', () => {
    expect(loadCart(createFakeStorage(), orderable)).toEqual([])
  })

  it('returns an empty cart when the stored value is corrupt', () => {
    expect(loadCart(createFakeStorage({ [CART_STORAGE_KEY]: 'garbage' }), orderable)).toEqual([])
  })

  it('returns an empty cart when storage throws or is missing', () => {
    expect(loadCart(blockedStorage, orderable)).toEqual([])
    expect(loadCart(null, orderable)).toEqual([])
  })

  it('reports failure when storage throws or is missing', () => {
    expect(saveCart(blockedStorage, [validLine])).toBe(false)
    expect(saveCart(null, [validLine])).toBe(false)
  })
})
