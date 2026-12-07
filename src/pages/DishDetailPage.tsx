import { useState } from 'react'
import { allergenLabel } from '../data/allergens'
import { dietaryLabel } from '../data/dietary'
import type { MenuItem } from '../data/types'
import { DishImage } from '../components/DishImage'
import { TableBadge } from '../components/TableBadge'
import { TableNotice } from '../components/TableNotice'
import { MAX_QUANTITY, stepQuantity } from '../utils/cart'
import { formatPrice, type AllergenInfo, type DishState } from '../utils/menu'
import type { TableResult } from '../utils/table'

interface DishDetailPageProps {
  item: MenuItem
  state: DishState
  allergens: AllergenInfo[]
  table: TableResult
  onBack: () => void
  onAdd: (quantity: number) => void
}

const stepperButton =
  'flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-gray-300 bg-white text-xl font-semibold disabled:cursor-not-allowed disabled:text-gray-400'

export function DishDetailPage({
  item,
  state,
  allergens,
  table,
  onBack,
  onAdd,
}: DishDetailPageProps) {
  const [quantity, setQuantity] = useState(1)
  const [asked, setAsked] = useState(false)
  const hasConflict = state.conflicts.length > 0

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-gray-50">
      <header className="flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver al menú"
          className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-xl"
        >
          ←
        </button>
        <div className="ml-auto">
          <TableBadge result={table} />
        </div>
      </header>
      <TableNotice result={table} />

      <main className="flex-1 space-y-3 px-4 py-4">
        <DishImage src={item.image} className="h-40 w-full" />

        <div className="flex items-start justify-between gap-3">
          <h1 className="text-xl font-bold">{item.name}</h1>
          <p className="shrink-0 text-lg font-bold">{formatPrice(item.price)}</p>
        </div>

        {hasConflict && (
          <p
            role="alert"
            className="rounded-md bg-amber-100 px-3 py-2 font-semibold text-amber-900"
          >
            ⚠️ Este plato contiene {state.conflicts.map(allergenLabel).join(', ')}, que marcaste
            como alergia.
          </p>
        )}

        <section
          aria-labelledby="allergens-title"
          className={`rounded-xl border p-3 ${
            hasConflict ? 'border-amber-500 bg-amber-50' : 'border-gray-200 bg-white'
          }`}
        >
          <h2 id="allergens-title" className="font-semibold">
            Alérgenos
          </h2>
          {allergens.length === 0 ? (
            <p className="mt-1 text-gray-800">Sin alérgenos declarados entre los 14 principales.</p>
          ) : (
            <ul className="mt-2 flex flex-wrap gap-2">
              {allergens.map(({ key, conflict }) => (
                <li
                  key={key}
                  className={`rounded-full px-3 py-1 text-sm font-semibold ${
                    conflict
                      ? 'bg-amber-200 text-amber-950 ring-2 ring-amber-600'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  {conflict ? '⚠️ ' : ''}
                  {allergenLabel(key)}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-xs text-gray-700">
            Información orientativa. Si tienes una alergia grave, confirma con el personal: puede
            haber contaminación cruzada en cocina.
          </p>
        </section>

        {item.dietary.length > 0 && (
          <ul aria-label="Etiquetas dietéticas" className="flex flex-wrap gap-1">
            {item.dietary.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-900"
              >
                {dietaryLabel(tag)}
              </li>
            ))}
          </ul>
        )}

        <p className="text-gray-800">{item.description}</p>
      </main>

      <footer className="sticky bottom-0 space-y-2 border-t border-gray-200 bg-white p-4">
        {state.action === 'add' && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setQuantity(stepQuantity(quantity, -1))}
              disabled={quantity <= 1}
              aria-label="Quitar una unidad"
              className={stepperButton}
            >
              −
            </button>
            <span aria-live="polite" className="min-w-6 text-center font-semibold">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity(stepQuantity(quantity, 1))}
              disabled={quantity >= MAX_QUANTITY}
              aria-label="Agregar una unidad"
              className={stepperButton}
            >
              +
            </button>
            <button
              type="button"
              onClick={() => onAdd(quantity)}
              className="min-h-11 flex-1 rounded-lg bg-emerald-700 px-4 font-semibold text-white"
            >
              Agregar al pedido · {formatPrice(item.price * quantity)}
            </button>
          </div>
        )}

        {state.action === 'consult-staff' && (
          <>
            <button
              type="button"
              onClick={() => setAsked(true)}
              className="min-h-11 w-full rounded-lg border border-amber-700 px-4 font-semibold text-amber-900"
            >
              Consultar con el personal
            </button>
            {asked && (
              <p role="status" className="text-sm text-gray-800">
                Pide ayuda a un miembro del personal. En esta demo el aviso no se envía.
              </p>
            )}
          </>
        )}

        {state.action === 'unavailable' && (
          <p className="text-center font-semibold text-gray-800">Agotado</p>
        )}
      </footer>
    </div>
  )
}
