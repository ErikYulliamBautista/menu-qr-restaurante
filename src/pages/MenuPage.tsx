import { allergenLabel } from '../data/allergens'
import type { AllergyDeclaration, MenuItem } from '../data/types'
import { CartButton } from '../components/CartButton'
import { CategoryNav } from '../components/CategoryNav'
import { DishCard } from '../components/DishCard'
import { TableNotice } from '../components/TableNotice'
import type { TableResult } from '../utils/table'
import { getDishState, type CategoryGroup } from '../utils/menu'

interface MenuPageProps {
  groups: CategoryGroup[]
  declaration: AllergyDeclaration
  cartCount: number
  cartTotal: number
  table: TableResult
  onEditAllergies: () => void
  onOpenCart: () => void
  onAdd: (item: MenuItem) => void
}

export function MenuPage({
  groups,
  declaration,
  cartCount,
  cartTotal,
  onEditAllergies,
  table,
  onOpenCart,
  onAdd,
}: MenuPageProps) {
  const summary =
    declaration.allergens.length === 0
      ? 'ninguna'
      : declaration.allergens.map(allergenLabel).join(', ')

  return (
    <div className="mx-auto min-h-screen max-w-md bg-gray-50 pb-24">
      <header className="flex items-start justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3">
        <div>
          <h1 className="text-lg font-bold text-emerald-700">Menú QR</h1>
          <div className="my-1">
            <TableNotice result={table} />
          </div>
          <p className="text-sm text-gray-700">Alergias: {summary}</p>
          {declaration.otherRestrictions !== '' && (
            <p className="text-sm text-gray-700">
              Otras restricciones: {declaration.otherRestrictions}{' '}
              <span className="text-gray-600">(no se verifican automáticamente)</span>
            </p>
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

      <CategoryNav categories={groups.map((group) => group.category)} />

      <main className="space-y-6 px-4 py-4">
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
                  onAdd={onAdd}
                />
              ))}
            </ul>
          </section>
        ))}
      </main>

      <CartButton count={cartCount} total={cartTotal} onClick={onOpenCart} />
    </div>
  )
}
