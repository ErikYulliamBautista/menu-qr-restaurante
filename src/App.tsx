import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { menu } from './data/catalog'
import { RESTAURANT } from './data/restaurant'
import type { AllergyDeclaration, MenuItem, Order } from './data/types'
import { useCart } from './hooks/useCart'
import { useChatbot } from './hooks/useChatbot'
import { useRoute } from './hooks/useRoute'
import { AllergyPage } from './pages/AllergyPage'
import { CartPage } from './pages/CartPage'
import { ConfirmationPage } from './pages/ConfirmationPage'
import { ConflictPage } from './pages/ConflictPage'
import { DishDetailPage } from './pages/DishDetailPage'
import { MenuPage } from './pages/MenuPage'
import { loadDeclaration, saveDeclaration } from './utils/allergyStorage'
import { browserStorage } from './utils/browserStorage'
import { cartItemCount, cartTotal, resolveLines } from './utils/cart'
import { findCartConflicts } from './utils/cartConflicts'
import { EMPTY_FILTERS, filterItems, type MenuFilters } from './utils/filters'
import { describeAllergens, getDishState, groupByCategory } from './utils/menu'
import { addOrder, buildOrder, getSubmitBlockers, nextOrderNumber } from './utils/order'
import { loadOrders, saveOrders } from './utils/orderStorage'
import { formatRoute, resolveRoute, type Route } from './utils/routes'
import { parseTable } from './utils/table'

const storage = browserStorage()
const table = parseTable(window.location.search)
const orderableItemIds = menu.items.filter((item) => item.available).map((item) => item.id)
const allItemIds = menu.items.map((item) => item.id)

function App() {
  const [declaration, setDeclaration] = useState<AllergyDeclaration | null>(() =>
    loadDeclaration(storage),
  )
  const [filters, setFilters] = useState<MenuFilters>(EMPTY_FILTERS)
  const [orders, setOrders] = useState<Order[]>(() => loadOrders(storage))
  const menuScroll = useRef(0)

  // Called right before the screen changes, while the menu is still on display
  const rememberMenuScroll = useCallback((from: Route) => {
    if (from.name === 'menu') menuScroll.current = window.scrollY
  }, [])

  const { route, navigate, goToMenu } = useRoute(rememberMenuScroll)
  const cart = useCart(storage, orderableItemIds)
  const chat = useChatbot({
    menu,
    declaredAllergens: declaration?.allergens ?? [],
    hours: RESTAURANT.hours,
    payment: RESTAURANT.payment,
  })

  // A route that points to something that does not exist becomes the menu
  const shown = resolveRoute(route, {
    itemIds: allItemIds,
    orderNumbers: orders.map((order) => order.number),
  })
  const shownKey = formatRoute(shown)
  const needsRedirect = shownKey !== formatRoute(route)

  useEffect(() => {
    if (needsRedirect) navigate({ name: 'menu' }, { replace: true })
  }, [needsRedirect, navigate])

  // The menu comes back where it was left, every other screen starts at the top
  const isMenu = shown.name === 'menu'
  useLayoutEffect(() => {
    window.scrollTo(0, isMenu ? menuScroll.current : 0)
  }, [shownKey, isMenu])

  if (declaration === null || shown.name === 'allergies') {
    return (
      <AllergyPage
        initial={declaration}
        table={table}
        onConfirm={(confirmed) => {
          saveDeclaration(storage, confirmed)
          setDeclaration(confirmed)
          // The whole cart is checked again against the new declaration
          const found = findCartConflicts(resolveLines(cart.lines, menu.items), confirmed.allergens)
          if (found.length > 0) {
            navigate({ name: 'conflicts' }, { replace: true })
          } else if (shown.name === 'allergies') {
            goToMenu()
          }
        }}
        onCancel={declaration ? goToMenu : undefined}
      />
    )
  }

  const resolved = resolveLines(cart.lines, menu.items)
  const conflicts = findCartConflicts(resolved, declaration.allergens)
  const blockers = getSubmitBlockers(table, resolved, declaration)

  // Safety net: even if the UI offered the button by mistake, a dish that is
  // unavailable or conflicts with the declared allergies is never added.
  function handleAdd(item: MenuItem, quantity = 1) {
    if (declaration && getDishState(item, declaration.allergens).action === 'add') {
      cart.add(item.id, quantity)
    }
  }

  // buildOrder checks the blockers again, so a disabled button is never the only protection
  function handleSubmit() {
    if (declaration === null) return
    const result = buildOrder({
      table,
      lines: resolveLines(cart.lines, menu.items),
      declaration,
      number: nextOrderNumber(orders),
      now: new Date(),
    })
    if (!result.ok) return
    const next = addOrder(orders, result.order)
    saveOrders(storage, next)
    setOrders(next)
    cart.clear()
    // Replaces the cart entry, so Back from the confirmation leads to the menu
    navigate({ name: 'confirmation', orderNumber: result.order.number }, { replace: true })
  }

  const lastOrder = orders.at(-1) ?? null

  if (shown.name === 'confirmation') {
    const order = orders.find((candidate) => candidate.number === shown.orderNumber)
    if (order) return <ConfirmationPage order={order} onBack={goToMenu} />
  }

  if (shown.name === 'conflicts') {
    return (
      <ConflictPage
        conflicts={conflicts}
        table={table}
        onRemove={cart.remove}
        onEditAllergies={() => navigate({ name: 'allergies' }, { replace: true })}
        onViewCart={() => navigate({ name: 'cart' })}
        onBack={goToMenu}
      />
    )
  }

  if (shown.name === 'cart') {
    return (
      <CartPage
        lines={resolved}
        declaration={declaration}
        table={table}
        conflicts={conflicts}
        blockers={blockers}
        onBack={goToMenu}
        onChangeQuantity={cart.changeQuantity}
        onNoteChange={cart.setNote}
        onResolveConflicts={() => navigate({ name: 'conflicts' })}
        onSubmit={handleSubmit}
      />
    )
  }

  if (shown.name === 'detail') {
    const item = menu.items.find((candidate) => candidate.id === shown.itemId)
    if (item) {
      return (
        <DishDetailPage
          item={item}
          state={getDishState(item, declaration.allergens)}
          allergens={describeAllergens(item, declaration.allergens)}
          table={table}
          onBack={goToMenu}
          onAdd={(quantity) => {
            handleAdd(item, quantity)
            goToMenu()
          }}
        />
      )
    }
  }

  const visibleItems = filterItems(menu.items, filters)
  const groups = groupByCategory({ categories: menu.categories, items: visibleItems })

  return (
    <MenuPage
      groups={groups}
      declaration={declaration}
      table={table}
      filters={filters}
      resultCount={visibleItems.length}
      totalCount={menu.items.length}
      cartCount={cartItemCount(resolved)}
      cartTotal={cartTotal(resolved)}
      cartHasConflicts={conflicts.length > 0}
      lastOrder={lastOrder}
      chatMessages={chat.messages}
      onAsk={chat.ask}
      onFiltersChange={setFilters}
      onEditAllergies={() => navigate({ name: 'allergies' })}
      onOpenCart={() => navigate({ name: 'cart' })}
      onOpenDish={(item) => navigate({ name: 'detail', itemId: item.id })}
      onOpenLastOrder={() => {
        if (lastOrder) navigate({ name: 'confirmation', orderNumber: lastOrder.number })
      }}
      onAdd={handleAdd}
    />
  )
}

export default App
