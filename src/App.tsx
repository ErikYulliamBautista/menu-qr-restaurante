import { useState } from 'react'
import { menu } from './data/catalog'
import type { AllergyDeclaration, MenuItem } from './data/types'
import { useCart } from './hooks/useCart'
import { AllergyPage } from './pages/AllergyPage'
import { CartPage } from './pages/CartPage'
import { MenuPage } from './pages/MenuPage'
import { loadDeclaration, saveDeclaration } from './utils/allergyStorage'
import { browserStorage } from './utils/browserStorage'
import { cartItemCount, cartTotal, resolveLines } from './utils/cart'
import { EMPTY_FILTERS, filterItems, type MenuFilters } from './utils/filters'
import { getDishState, groupByCategory } from './utils/menu'
import { parseTable } from './utils/table'

const storage = browserStorage()
const table = parseTable(window.location.search)
const orderableItemIds = menu.items.filter((item) => item.available).map((item) => item.id)

function App() {
  const [declaration, setDeclaration] = useState<AllergyDeclaration | null>(() =>
    loadDeclaration(storage),
  )
  const [editing, setEditing] = useState(false)
  const [view, setView] = useState<'menu' | 'cart'>('menu')
  const [filters, setFilters] = useState<MenuFilters>(EMPTY_FILTERS)
  const cart = useCart(storage, orderableItemIds)

  function goTo(next: 'menu' | 'cart') {
    setView(next)
    window.scrollTo(0, 0)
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
        }}
        onCancel={declaration ? () => setEditing(false) : undefined}
      />
    )
  }

  const resolved = resolveLines(cart.lines, menu.items)

  // Safety net: even if the UI offered the button by mistake, a dish that is
  // unavailable or conflicts with the declared allergies is never added.
  function handleAdd(item: MenuItem) {
    if (declaration && getDishState(item, declaration.allergens).action === 'add') {
      cart.add(item.id)
    }
  }

  if (view === 'cart') {
    return (
      <CartPage
        lines={resolved}
        declaration={declaration}
        table={table}
        onBack={() => goTo('menu')}
        onChangeQuantity={cart.changeQuantity}
        onNoteChange={cart.setNote}
      />
    )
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
      onFiltersChange={setFilters}
      onEditAllergies={() => setEditing(true)}
      onOpenCart={() => goTo('cart')}
      onAdd={handleAdd}
    />
  )
}

export default App
