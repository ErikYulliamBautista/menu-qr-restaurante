import { describe, expect, it } from 'vitest'
import {
  INITIAL_NAV_STATE,
  backToMenuSteps,
  formatRoute,
  parseNavState,
  parseRoute,
  resolveRoute,
  routeUrl,
  stateAfterNavigation,
  type NavState,
  type Route,
} from './routes'
import { parseTable } from './table'

const menu: Route = { name: 'menu' }
const cart: Route = { name: 'cart' }
const conflicts: Route = { name: 'conflicts' }
const allergies: Route = { name: 'allergies' }
const detail = (itemId: string): Route => ({ name: 'detail', itemId })
const confirmation = (orderNumber: number): Route => ({ name: 'confirmation', orderNumber })

describe('parseRoute', () => {
  it.each<[string, Route]>([
    ['', menu],
    ['#', menu],
    ['#/', menu],
    ['#/carrito', cart],
    ['carrito', cart],
    ['#/carrito/', cart],
    ['#/conflictos', conflicts],
    ['#/alergias', allergies],
    ['#/plato/ajiaco-santafereno', detail('ajiaco-santafereno')],
    ['#/pedido/101', confirmation(101)],
    ['#/pedido/007', confirmation(7)],
  ])('reads "%s"', (hash, expected) => {
    expect(parseRoute(hash)).toEqual(expected)
  })

  it.each([
    '#/nada',
    '#/carrito/extra',
    '#/plato',
    '#/plato/a/b',
    '#/plato/%E0%A4%A',
    '#/pedido',
    '#/pedido/abc',
    '#/pedido/0',
    '#/pedido/-5',
    '#/pedido/1.5',
    '#/pedido/1234567890',
  ])('falls back to the menu for "%s"', (hash) => {
    expect(parseRoute(hash)).toEqual(menu)
  })
})

describe('formatRoute', () => {
  it('writes the hash of every route', () => {
    expect(formatRoute(menu)).toBe('#/')
    expect(formatRoute(cart)).toBe('#/carrito')
    expect(formatRoute(conflicts)).toBe('#/conflictos')
    expect(formatRoute(allergies)).toBe('#/alergias')
    expect(formatRoute(detail('ajiaco-santafereno'))).toBe('#/plato/ajiaco-santafereno')
    expect(formatRoute(confirmation(101))).toBe('#/pedido/101')
  })

  it('escapes characters that would break the route', () => {
    expect(formatRoute(detail('a b/ñ?#'))).toBe('#/plato/a%20b%2F%C3%B1%3F%23')
  })

  it('round trips every kind of route', () => {
    const routes = [
      menu,
      cart,
      conflicts,
      allergies,
      detail('ajiaco'),
      detail('a b/ñ?#'),
      confirmation(250),
    ]
    for (const route of routes) {
      expect(parseRoute(formatRoute(route))).toEqual(route)
    }
  })
})

describe('routeUrl', () => {
  it('keeps the query string and adds the hash', () => {
    expect(routeUrl({ pathname: '/menu-qr-restaurante/', search: '?mesa=7' }, cart)).toBe(
      '/menu-qr-restaurante/?mesa=7#/carrito',
    )
  })

  it('works without a query string', () => {
    expect(routeUrl({ pathname: '/menu-qr-restaurante/', search: '' }, menu)).toBe(
      '/menu-qr-restaurante/#/',
    )
  })

  it('never loses the table number, whatever the screen', () => {
    const routes = [menu, cart, conflicts, allergies, detail('ajiaco'), confirmation(101)]
    for (const route of routes) {
      const url = routeUrl({ pathname: '/menu-qr-restaurante/', search: '?mesa=12' }, route)
      const { search } = new URL(url, 'https://example.com')
      expect(parseTable(search)).toEqual({ status: 'valid', table: 12 })
    }
  })
})

describe('resolveRoute', () => {
  const context = { itemIds: ['ajiaco', 'limonada'], orderNumbers: [101, 102] }

  it('keeps the routes that need no data', () => {
    for (const route of [menu, cart, conflicts, allergies]) {
      expect(resolveRoute(route, context)).toEqual(route)
    }
  })

  it('keeps a detail route when the dish exists', () => {
    expect(resolveRoute(detail('ajiaco'), context)).toEqual(detail('ajiaco'))
  })

  it('sends a detail route of an unknown dish to the menu', () => {
    expect(resolveRoute(detail('zzz'), context)).toEqual(menu)
  })

  it('keeps a confirmation route when the order exists', () => {
    expect(resolveRoute(confirmation(102), context)).toEqual(confirmation(102))
  })

  it('sends a confirmation route of an unknown order to the menu', () => {
    expect(resolveRoute(confirmation(999), context)).toEqual(menu)
  })
})

describe('parseNavState', () => {
  it.each([null, undefined, 5, 'x', {}, { depth: -1 }, { depth: 1.5 }, { depth: '1' }])(
    'starts from zero when the state is %j',
    (value) => {
      expect(parseNavState(value)).toEqual(INITIAL_NAV_STATE)
    },
  )

  it('reads a valid state', () => {
    expect(parseNavState({ depth: 2, menuDepth: 0 })).toEqual({ depth: 2, menuDepth: 0 })
    expect(parseNavState({ depth: 3, menuDepth: null })).toEqual({ depth: 3, menuDepth: null })
  })

  it.each([5, -1, '0', 1.5, 2])('drops an invalid menuDepth (%j)', (menuDepth) => {
    expect(parseNavState({ depth: 2, menuDepth })).toEqual({ depth: 2, menuDepth: null })
  })
})

describe('stateAfterNavigation', () => {
  const at = (depth: number, menuDepth: number | null): NavState => ({ depth, menuDepth })

  it('remembers the menu entry when moving forward from the menu', () => {
    expect(stateAfterNavigation(at(0, null), menu, cart, false)).toEqual(at(1, 0))
    expect(stateAfterNavigation(at(3, null), menu, detail('a'), false)).toEqual(at(4, 3))
  })

  it('keeps the known menu entry when moving forward from another screen', () => {
    expect(stateAfterNavigation(at(1, 0), cart, conflicts, false)).toEqual(at(2, 0))
  })

  it('does not know the menu entry when the app was opened on another screen', () => {
    expect(stateAfterNavigation(at(0, null), cart, conflicts, false)).toEqual(at(1, null))
  })

  it('keeps the depth when replacing the current entry', () => {
    expect(stateAfterNavigation(at(1, 0), cart, confirmation(101), true)).toEqual(at(1, 0))
  })

  it('forgets the menu entry when replacing a menu entry by another screen', () => {
    expect(stateAfterNavigation(at(2, null), menu, conflicts, true)).toEqual(at(2, null))
  })

  it('has no menu entry to remember when the destination is the menu', () => {
    expect(stateAfterNavigation(at(1, 0), cart, menu, true)).toEqual(at(1, null))
    expect(stateAfterNavigation(at(1, 0), cart, menu, false)).toEqual(at(2, null))
  })
})

describe('backToMenuSteps', () => {
  it('needs no steps when already on the menu', () => {
    expect(backToMenuSteps({ depth: 2, menuDepth: null }, menu)).toBe(0)
  })

  it('goes back one step from a screen opened from the menu', () => {
    expect(backToMenuSteps({ depth: 1, menuDepth: 0 }, cart)).toBe(-1)
  })

  it('goes back several steps through a chain of screens', () => {
    expect(backToMenuSteps({ depth: 3, menuDepth: 0 }, conflicts)).toBe(-3)
  })

  it('does not know how far the menu is when it was never visited', () => {
    expect(backToMenuSteps({ depth: 1, menuDepth: null }, cart)).toBeNull()
    expect(backToMenuSteps({ depth: 0, menuDepth: null }, cart)).toBeNull()
  })
})
