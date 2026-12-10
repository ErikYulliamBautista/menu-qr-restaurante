import { describe, expect, it } from 'vitest'
import type { AllergenKey } from '../data/allergens'
import type { AllergyDeclaration, CartLine, MenuItem, Order } from '../data/types'
import { resolveLines } from './cart'
import {
  BLOCKER_MESSAGES,
  FIRST_ORDER_NUMBER,
  MAX_STORED_ORDERS,
  addOrder,
  buildOrder,
  getSubmitBlockers,
  nextOrderNumber,
  type BuildOrderResult,
  type SubmitBlocker,
} from './order'
import type { TableResult } from './table'

function dish(id: string, price: number, allergens: string[] = [], available = true): MenuItem {
  return {
    id,
    name: `Plato ${id}`,
    description: '',
    price,
    category: 'x',
    image: '',
    dietary: [],
    allergens,
    available,
  }
}

function line(id: string, itemId: string, quantity = 1, note = ''): CartLine {
  return { id, itemId, quantity, note }
}

const items = [
  dish('empanadas', 14000, ['peanuts']),
  dish('ajiaco', 32000, ['milk']),
  dish('limonada', 12000),
  dish('agotado', 5000, [], false),
]

const resolve = (cartLines: CartLine[]) => resolveLines(cartLines, items)
const validTable: TableResult = { status: 'valid', table: 7 }
const declare = (...allergens: AllergenKey[]): AllergyDeclaration => ({
  allergens,
  otherRestrictions: '',
})
const now = new Date('2026-12-10T15:30:00.000Z')

function orderOf(result: BuildOrderResult): Order {
  if (!result.ok) throw new Error('expected an order, got blockers: ' + result.blockers.join(', '))
  return result.order
}

describe('getSubmitBlockers', () => {
  it('has no blockers when the order can be sent', () => {
    const lines = resolve([line('l1', 'empanadas')])
    expect(getSubmitBlockers(validTable, lines, declare('milk'))).toEqual([])
  })

  it('blocks an empty cart', () => {
    expect(getSubmitBlockers(validTable, [], declare())).toEqual(['empty-cart'])
  })

  it.each<TableResult>([{ status: 'missing' }, { status: 'invalid' }])(
    'blocks when the table is %j',
    (table) => {
      const lines = resolve([line('l1', 'empanadas')])
      expect(getSubmitBlockers(table, lines, declare())).toEqual(['no-table'])
    },
  )

  it('blocks when a dish contains a declared allergen', () => {
    const lines = resolve([line('l1', 'empanadas'), line('l2', 'ajiaco')])
    expect(getSubmitBlockers(validTable, lines, declare('milk'))).toEqual(['allergy-conflict'])
  })

  it('blocks a sold-out dish', () => {
    const lines = resolve([line('l1', 'agotado')])
    expect(getSubmitBlockers(validTable, lines, declare())).toEqual(['unavailable-dish'])
  })

  it('reports every blocker in a stable order', () => {
    const lines = resolve([line('l1', 'ajiaco'), line('l2', 'agotado')])
    expect(getSubmitBlockers({ status: 'missing' }, lines, declare('milk'))).toEqual([
      'no-table',
      'allergy-conflict',
      'unavailable-dish',
    ])
  })

  it('unblocks the order once the conflicting dish is gone', () => {
    const both = [line('l1', 'empanadas'), line('l2', 'ajiaco')]
    expect(getSubmitBlockers(validTable, resolve(both), declare('milk'))).not.toEqual([])
    expect(getSubmitBlockers(validTable, resolve(both.slice(0, 1)), declare('milk'))).toEqual([])
  })

  it('has a message for every blocker', () => {
    const blockers: SubmitBlocker[] = [
      'empty-cart',
      'no-table',
      'allergy-conflict',
      'unavailable-dish',
    ]
    for (const blocker of blockers) {
      expect(BLOCKER_MESSAGES[blocker].length).toBeGreaterThan(0)
    }
  })
})

describe('buildOrder', () => {
  const input = (overrides: Partial<Parameters<typeof buildOrder>[0]> = {}) => ({
    table: validTable,
    lines: resolve([line('l1', 'empanadas', 2), line('l2', 'limonada')]),
    declaration: declare(),
    number: 101,
    now,
    ...overrides,
  })

  it('builds the complete order', () => {
    expect(buildOrder(input())).toEqual({
      ok: true,
      order: {
        number: 101,
        table: 7,
        createdAt: '2026-12-10T15:30:00.000Z',
        status: 'received',
        total: 40000,
        allergies: { allergens: [], otherRestrictions: '' },
        lines: [
          {
            itemId: 'empanadas',
            name: 'Plato empanadas',
            unitPrice: 14000,
            quantity: 2,
            note: '',
            allergens: ['peanuts'],
          },
          {
            itemId: 'limonada',
            name: 'Plato limonada',
            unitPrice: 12000,
            quantity: 1,
            note: '',
            allergens: [],
          },
        ],
      },
    })
  })

  it('stores the table number read from the URL', () => {
    const order = orderOf(buildOrder(input({ table: { status: 'valid', table: 12 } })))
    expect(order.table).toBe(12)
  })

  it('keeps the note of each line, trimmed', () => {
    const lines = resolve([line('l1', 'empanadas', 1, '  sin ají  ')])
    expect(orderOf(buildOrder(input({ lines }))).lines[0].note).toBe('sin ají')
  })

  it('keeps two lines of the same dish separate', () => {
    const lines = resolve([line('l1', 'empanadas', 1, 'sin ají'), line('l2', 'empanadas', 2)])
    const order = orderOf(buildOrder(input({ lines })))
    expect(order.lines.map((item) => [item.quantity, item.note])).toEqual([
      [1, 'sin ají'],
      [2, ''],
    ])
    expect(order.total).toBe(42000)
  })

  it('stores the declared allergies of the diner', () => {
    const declaration = { allergens: ['peanuts' as const], otherRestrictions: 'sin picante' }
    const lines = resolve([line('l1', 'limonada')])
    expect(orderOf(buildOrder(input({ lines, declaration }))).allergies).toEqual(declaration)
  })

  it('does not share arrays with its inputs', () => {
    const declaration = declare('milk')
    const local = dish('local', 1000, ['eggs'])
    const lines = resolveLines([line('l1', 'local')], [local])
    const order = orderOf(buildOrder(input({ lines, declaration })))
    declaration.allergens.push('fish')
    local.allergens.push('sesame')
    expect(order.allergies.allergens).toEqual(['milk'])
    expect(order.lines[0].allergens).toEqual(['eggs'])
  })

  it('refuses to build an order for an empty cart', () => {
    expect(buildOrder(input({ lines: [] }))).toEqual({ ok: false, blockers: ['empty-cart'] })
  })

  it('refuses to build an order without a valid table', () => {
    expect(buildOrder(input({ table: { status: 'invalid' } }))).toEqual({
      ok: false,
      blockers: ['no-table'],
    })
  })

  it('refuses to build an order with an allergen conflict', () => {
    const lines = resolve([line('l1', 'ajiaco')])
    expect(buildOrder(input({ lines, declaration: declare('milk') }))).toEqual({
      ok: false,
      blockers: ['allergy-conflict'],
    })
  })
})

function makeOrder(number: number): Order {
  return {
    number,
    table: 7,
    createdAt: '2026-12-10T15:30:00.000Z',
    status: 'received',
    total: 1000,
    allergies: { allergens: [], otherRestrictions: '' },
    lines: [{ itemId: 'a', name: 'A', unitPrice: 1000, quantity: 1, note: '', allergens: [] }],
  }
}

describe('nextOrderNumber', () => {
  it('starts at the first order number', () => {
    expect(nextOrderNumber([])).toBe(FIRST_ORDER_NUMBER)
    expect(FIRST_ORDER_NUMBER).toBe(101)
  })

  it('continues after the last order', () => {
    expect(nextOrderNumber([makeOrder(101), makeOrder(102)])).toBe(103)
  })

  it('uses the highest number even when the list is out of order', () => {
    expect(nextOrderNumber([makeOrder(105), makeOrder(101)])).toBe(106)
  })
})

describe('addOrder', () => {
  it('appends the order at the end', () => {
    expect(addOrder([makeOrder(101)], makeOrder(102)).map((order) => order.number)).toEqual([
      101, 102,
    ])
  })

  it('keeps only the most recent orders', () => {
    let orders: Order[] = []
    for (let number = 101; number < 101 + MAX_STORED_ORDERS + 5; number++) {
      orders = addOrder(orders, makeOrder(number))
    }
    expect(orders).toHaveLength(MAX_STORED_ORDERS)
    expect(orders[0].number).toBe(106)
    expect(orders.at(-1)?.number).toBe(101 + MAX_STORED_ORDERS + 4)
  })

  it('does not modify the original list', () => {
    const orders = [makeOrder(101)]
    addOrder(orders, makeOrder(102))
    expect(orders).toHaveLength(1)
  })
})
