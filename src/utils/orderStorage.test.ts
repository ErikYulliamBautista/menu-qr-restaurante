import { describe, expect, it } from 'vitest'
import type { Order, OrderLine } from '../data/types'
import { MAX_QUANTITY } from './cart'
import { ORDERS_STORAGE_KEY, loadOrders, parseOrders, saveOrders } from './orderStorage'

const validLine: OrderLine = {
  itemId: 'ajiaco',
  name: 'Ajiaco santafereño',
  unitPrice: 32000,
  quantity: 2,
  note: 'sin cebolla',
  allergens: ['milk'],
}

const validOrder: Order = {
  number: 101,
  table: 7,
  createdAt: '2026-12-10T15:30:00.000Z',
  lines: [validLine],
  allergies: { allergens: ['peanuts'], otherRestrictions: 'sin picante' },
  total: 64000,
  status: 'received',
}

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

const invalidPatches: [string, Record<string, unknown>][] = [
  ['number zero', { number: 0 }],
  ['table above the maximum', { table: 1000 }],
  ['invalid date', { createdAt: 'ayer' }],
  ['no lines', { lines: [] }],
  ['lines that are not a list', { lines: 'x' }],
  ['a line that is not an object', { lines: [5] }],
  ['a numeric dish id', { lines: [{ ...validLine, itemId: 5 }] }],
  ['a zero price', { lines: [{ ...validLine, unitPrice: 0 }], total: 0 }],
  ['a quantity above the maximum', { lines: [{ ...validLine, quantity: MAX_QUANTITY + 1 }] }],
  ['non-text line allergens', { lines: [{ ...validLine, allergens: [1] }] }],
  ['line allergens that are not a list', { lines: [{ ...validLine, allergens: 'milk' }] }],
  ['a total that does not match the lines', { total: 1 }],
  ['an unknown status', { status: 'burnt' }],
  [
    'an invalid allergen key in the declaration',
    { allergies: { allergens: ['shellfish'], otherRestrictions: '' } },
  ],
]

describe('parseOrders', () => {
  it('returns an empty list when nothing was stored', () => {
    expect(parseOrders(null)).toEqual([])
  })

  it('returns an empty list for text that is not valid JSON', () => {
    expect(parseOrders('{broken')).toEqual([])
  })

  it('returns an empty list when the value is not a list', () => {
    expect(parseOrders('{"number":101}')).toEqual([])
  })

  it('keeps valid orders', () => {
    expect(parseOrders(JSON.stringify([validOrder]))).toEqual([validOrder])
  })

  it('drops an entry that is not an object and keeps the valid ones', () => {
    expect(parseOrders(JSON.stringify([5, validOrder]))).toEqual([validOrder])
  })

  it.each(invalidPatches)('drops an order with %s', (_name, patch) => {
    expect(parseOrders(JSON.stringify([{ ...validOrder, ...patch }]))).toEqual([])
  })

  it('keeps the valid orders when another one is corrupt', () => {
    const corrupt = { ...validOrder, number: 102, total: 1 }
    expect(parseOrders(JSON.stringify([validOrder, corrupt]))).toEqual([validOrder])
  })
})

describe('saveOrders and loadOrders', () => {
  it('loads what was saved', () => {
    const storage = createFakeStorage()
    expect(saveOrders(storage, [validOrder])).toBe(true)
    expect(loadOrders(storage)).toEqual([validOrder])
  })

  it('returns an empty list when nothing was saved', () => {
    expect(loadOrders(createFakeStorage())).toEqual([])
  })

  it('returns an empty list when the stored value is corrupt', () => {
    expect(loadOrders(createFakeStorage({ [ORDERS_STORAGE_KEY]: 'garbage' }))).toEqual([])
  })

  it('returns an empty list when storage throws or is missing', () => {
    expect(loadOrders(blockedStorage)).toEqual([])
    expect(loadOrders(null)).toEqual([])
  })

  it('reports failure when storage throws or is missing', () => {
    expect(saveOrders(blockedStorage, [validOrder])).toBe(false)
    expect(saveOrders(null, [validOrder])).toBe(false)
  })
})
