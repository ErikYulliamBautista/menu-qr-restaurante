import { useRef, useState } from 'react'
import { menu } from './data/catalog'
import type { AllergyDeclaration, MenuItem } from './data/types'
import { useCart } from './hooks/useCart'
import { AllergyPage } from './pages/AllergyPage'
import { CartPage } from './pages/CartPage'
import { ConflictPage } from './pages/ConflictPage'
import { DishDetailPage } from './pages/DishDetailPage'
import { MenuPage } from './pages/MenuPage'
import { loadDeclaration, saveDeclaration } from './utils/allergyStorage'
import { browserStorage } from './utils/browserStorage'
import { cartItemCount, cartTotal, resolveLines } from './utils/cart'
import { findCartConflicts } from './utils/cartConflicts'
import { EMPTY_FILTERS, filterItems, type MenuFilters } from './utils/filters'
import { describeAllergens, getDishState, groupByCategory } from './utils/menu'
import { parseTable } from './utils/table'

const storage = browserStorage()
const table = parseTable(window.location.search)
const orderableItemIds = menu.items.filter((item) => item.available).map((item) => item.id)

type View =
  { name: 'menu' } | { name: 'cart' } | { name: 'conflicts' } | { name: 'detail'; itemId: string }

function App() {
  const [declaration, setDeclaration] = useState<AllergyDeclaration | null>(() =>
    loadDeclaration(storage),
  )
  const [editing, setEditing] = useState(false)
  const [view, setView] = useState<View>({ name: 'menu' })
  const [filters, setFilters] = useState<MenuFilters>(EMPTY_FILTERS)
  const menuScroll = useRef(0)
  const cart = useCart(storage, orderableItemIds)

  // Leaving the menu remembers where the diner was, coming back restores it
  function show(next: View) {
    if (view.name === 'menu') menuScroll.current = window.scrollY
    setView(next)
    if (next.name === 'menu') {
      const y = menuScroll.current
      requestAnimationFrame(() => window.scrollTo(0, y))
    } else {
      window.scrollTo(0, 0)
    }
  }

  if (declaration === null || editing) {
    return (
      <AllergyPage
        initial={declaration}
        table={table}
        onConfirm={(confirmed) => {
          saveDeclaration(storage, confirmed)
          setDeclaration(confirmed)
          setEditing(false)
          // The whole cart is checked again against the new declaration
          const found = findCartConflicts(resolveLines(cart.lines, menu.items), confirmed.allergens)
          if (found.length > 0) {
            setView({ name: 'conflicts' })
            window.scrollTo(0, 0)
          }
        }}
        onCancel={declaration ? () => setEditing(false) : undefined}
      />
    )
  }

  const resolved = resolveLines(cart.lines, menu.items)
  const conflicts = findCartConflicts(resolved, declaration.allergens)

  // Safety net: even if the UI offered the button by mistake, a dish that is
  // unavailable or conflicts with the declared allergies is never added.
  function handleAdd(item: MenuItem, quantity = 1) {
    if (declaration && getDishState(item, declaration.allergens).action === 'add') {
      cart.add(item.id, quantity)
    }
  }

  if (view.name === 'conflicts') {
    return (
      <ConflictPage
        conflicts={conflicts}
        table={table}
        onRemove={cart.remove}
        onEditAllergies={() => setEditing(true)}
        onViewCart={() => show({ name: 'cart' })}
        onBack={() => show({ name: 'menu' })}
      />
    )
  }

  if (view.name === 'cart') {
    return (
      <CartPage
        lines={resolved}
        declaration={declaration}
        table={table}
        conflicts={conflicts}
        onBack={() => show({ name: 'menu' })}
        onChangeQuantity={cart.changeQuantity}
        onNoteChange={cart.setNote}
        onResolveConflicts={() => show({ name: 'conflicts' })}
      />
    )
  }

  if (view.name === 'detail') {
    const item = menu.items.find((candidate) => candidate.id === view.itemId)
    if (item) {
      return (
        <DishDetailPage
          item={item}
          state={getDishState(item, declaration.allergens)}
          allergens={describeAllergens(item, declaration.allergens)}
          table={table}
          onBack={() => show({ name: 'menu' })}
          onAdd={(quantity) => {
            handleAdd(item, quantity)
            show({ name: 'menu' })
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
      onFiltersChange={setFilters}
      onEditAllergies={() => setEditing(true)}
      onOpenCart={() => show({ name: 'cart' })}
      onOpenDish={(item) => show({ name: 'detail', itemId: item.id })}
      onAdd={handleAdd}
    />
  )
}

export default App
