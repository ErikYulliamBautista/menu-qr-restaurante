import { allergenLabel } from '../data/allergens'
import type { AllergyDeclaration, MenuItem, Order } from '../data/types'
import { CartButton } from '../components/CartButton'
import { CategoryNav } from '../components/CategoryNav'
import { DishCard } from '../components/DishCard'
import { FilterBar } from '../components/FilterBar'
import { TableBadge } from '../components/TableBadge'
import { TableNotice } from '../components/TableNotice'
import { EMPTY_FILTERS, type MenuFilters } from '../utils/filters'
import { getDishState, type CategoryGroup } from '../utils/menu'
import type { TableResult } from '../utils/table'
import { ChatWidget } from '../components/ChatWidget'
import type { ChatMessage } from '../utils/chatbot'

interface MenuPageProps {
  groups: CategoryGroup[]
  declaration: AllergyDeclaration
  table: TableResult
  filters: MenuFilters
  resultCount: number
  totalCount: number
  cartCount: number
  cartTotal: number
  cartHasConflicts: boolean
  lastOrder: Order | null
  chatMessages: ChatMessage[]
  onFiltersChange: (filters: MenuFilters) => void
  onEditAllergies: () => void
  onOpenCart: () => void
  onOpenDish: (item: MenuItem) => void
  onAdd: (item: MenuItem) => void
  onOpenLastOrder: () => void
  onAsk: (question: string) => void
}

export function MenuPage({
  groups,
  declaration,
  table,
  filters,
  resultCount,
  totalCount,
  cartCount,
  cartTotal,
  cartHasConflicts,
  lastOrder,
  chatMessages,
  onFiltersChange,
  onEditAllergies,
  onOpenCart,
  onOpenDish,
  onAdd,
  onOpenLastOrder,
  onAsk,
}: MenuPageProps) {
  const summary =
    declaration.allergens.length === 0
      ? 'ninguna'
      : declaration.allergens.map(allergenLabel).join(', ')

  return (
    <div className="mx-auto min-h-screen max-w-md bg-gray-50 pb-40">
      <header className="flex items-start justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3">
        <div>
          <h1 className="text-lg font-bold text-emerald-700">Menú QR</h1>
          <div className="my-1">
            <TableBadge result={table} />
          </div>
          <p className="text-sm text-gray-700">Alergias: {summary}</p>
          {declaration.otherRestrictions !== '' && (
            <p className="text-sm text-gray-700">
              Otras restricciones: {declaration.otherRestrictions}{' '}
              <span className="text-gray-600">(no se verifican automáticamente)</span>
            </p>
          )}
          {lastOrder && (
            <button
              type="button"
              onClick={onOpenLastOrder}
              className="mt-1 min-h-11 text-sm font-medium text-emerald-800 underline"
            >
              Ver mi último pedido (#{lastOrder.number}, mesa {lastOrder.table})
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onEditAllergies}
          className="min-h-11 shrink-0 rounded-lg border border-gray-300 px-4 font-medium"
        >
          Editar
        </button>
      </header>
      <TableNotice result={table} />

      <FilterBar
        filters={filters}
        onChange={onFiltersChange}
        resultCount={resultCount}
        totalCount={totalCount}
      />

      {groups.length > 0 && <CategoryNav categories={groups.map((group) => group.category)} />}

      <main className="space-y-6 px-4 py-4">
        {groups.length === 0 && (
          <div className="py-10 text-center">
            <p className="text-lg font-semibold">No encontramos platos con esos filtros</p>
            <p className="mt-1 text-gray-700">Prueba con otra búsqueda o quita algún filtro.</p>
            <button
              type="button"
              onClick={() => onFiltersChange(EMPTY_FILTERS)}
              className="mt-4 min-h-11 rounded-lg bg-emerald-700 px-6 font-semibold text-white"
            >
              Limpiar filtros
            </button>
          </div>
        )}

        {groups.map(({ category, items }) => (
          <section
            key={category.id}
            id={`category-${category.id}`}
            aria-labelledby={`category-title-${category.id}`}
            className="scroll-mt-16"
          >
            <h2 id={`category-title-${category.id}`} className="mb-2 text-xl font-bold">
              {category.name}
            </h2>
            <ul className="space-y-3">
              {items.map((item) => (
                <DishCard
                  key={item.id}
                  item={item}
                  state={getDishState(item, declaration.allergens)}
                  onOpen={onOpenDish}
                  onAdd={onAdd}
                />
              ))}
            </ul>
          </section>
        ))}
      </main>
      <ChatWidget messages={chatMessages} onAsk={onAsk} />

      <CartButton
        count={cartCount}
        total={cartTotal}
        warning={cartHasConflicts}
        onClick={onOpenCart}
      />
    </div>
  )
}
