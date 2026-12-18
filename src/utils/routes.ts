export type Route =
  | { name: 'menu' }
  | { name: 'cart' }
  | { name: 'conflicts' }
  | { name: 'allergies' }
  | { name: 'detail'; itemId: string }
  | { name: 'confirmation'; orderNumber: number }

const MENU: Route = { name: 'menu' }

export function parseRoute(hash: string): Route {
  const segments = hash.replace(/^#/, '').split('/').filter(Boolean)
  const [first, second] = segments

  if (segments.length === 1) {
    if (first === 'carrito') return { name: 'cart' }
    if (first === 'conflictos') return { name: 'conflicts' }
    if (first === 'alergias') return { name: 'allergies' }
  }

  if (segments.length === 2 && first === 'plato') {
    try {
      return { name: 'detail', itemId: decodeURIComponent(second) }
    } catch {
      return MENU
    }
  }

  if (segments.length === 2 && first === 'pedido' && /^\d{1,9}$/.test(second)) {
    const orderNumber = Number(second)
    if (orderNumber > 0) return { name: 'confirmation', orderNumber }
  }

  return MENU
}

export function formatRoute(route: Route): string {
  switch (route.name) {
    case 'menu':
      return '#/'
    case 'cart':
      return '#/carrito'
    case 'conflicts':
      return '#/conflictos'
    case 'allergies':
      return '#/alergias'
    case 'detail':
      return `#/plato/${encodeURIComponent(route.itemId)}`
    case 'confirmation':
      return `#/pedido/${route.orderNumber}`
  }
}

// The query string (with ?mesa=) always stays, the hash is the only part that changes
export function routeUrl(location: { pathname: string; search: string }, route: Route): string {
  return `${location.pathname}${location.search}${formatRoute(route)}`
}

export interface RouteContext {
  itemIds: readonly string[]
  orderNumbers: readonly number[]
}

// A route that points to something that does not exist becomes the menu
export function resolveRoute(route: Route, context: RouteContext): Route {
  if (route.name === 'detail' && !context.itemIds.includes(route.itemId)) return MENU
  if (route.name === 'confirmation' && !context.orderNumbers.includes(route.orderNumber)) {
    return MENU
  }
  return route
}

export interface NavState {
  depth: number
  menuDepth: number | null
}

export const INITIAL_NAV_STATE: NavState = { depth: 0, menuDepth: null }

function isMenuDepth(value: unknown, depth: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < depth
}

// What the browser stored in the history entry, which can be anything
export function parseNavState(value: unknown): NavState {
  if (typeof value !== 'object' || value === null) return INITIAL_NAV_STATE
  const { depth, menuDepth } = value as Record<string, unknown>
  if (typeof depth !== 'number' || !Number.isInteger(depth) || depth < 0) return INITIAL_NAV_STATE
  return { depth, menuDepth: isMenuDepth(menuDepth, depth) ? menuDepth : null }
}

export function stateAfterNavigation(
  state: NavState,
  from: Route,
  to: Route,
  replace: boolean,
): NavState {
  const depth = replace ? state.depth : state.depth + 1
  if (to.name === 'menu') return { depth, menuDepth: null }
  const menuDepth = replace || from.name !== 'menu' ? state.menuDepth : state.depth
  return { depth, menuDepth }
}

// How many history steps back is the menu: 0 if already there, null if unknown
export function backToMenuSteps(state: NavState, route: Route): number | null {
  if (route.name === 'menu') return 0
  return state.menuDepth === null ? null : state.menuDepth - state.depth
}
