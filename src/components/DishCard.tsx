import { useState } from 'react'
import { allergenLabel } from '../data/allergens'
import { dietaryLabel } from '../data/dietary'
import type { MenuItem } from '../data/types'
import { formatPrice, type DishState } from '../utils/menu'
import { DishImage } from './DishImage'

interface DishCardProps {
  item: MenuItem
  state: DishState
  onAdd: (item: MenuItem) => void
  onOpen: (item: MenuItem) => void
}

export function DishCard({ item, state, onAdd, onOpen }: DishCardProps) {
  const [asked, setAsked] = useState(false)
  const hasConflict = state.conflicts.length > 0

  return (
    <li
      className={`rounded-xl border p-3 ${
        hasConflict ? 'border-amber-500 bg-amber-50' : 'border-gray-200 bg-white'
      }`}
    >
      <div className="flex gap-3">
        <DishImage src={item.image} />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">
            <button
              type="button"
              onClick={() => onOpen(item)}
              className="min-h-11 text-left underline decoration-gray-400 underline-offset-2"
            >
              {item.name}
              <span className="sr-only"> (ver detalle)</span>
            </button>
          </h3>
          <p className="mt-1 line-clamp-3 text-sm text-gray-700">{item.description}</p>
          {item.dietary.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1">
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
        </div>
      </div>

      {hasConflict && (
        <p className="mt-2 rounded-md bg-amber-100 px-2 py-1 text-sm font-semibold text-amber-900">
          ⚠️ Contiene: {state.conflicts.map(allergenLabel).join(', ')}
        </p>
      )}

      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="font-semibold">{formatPrice(item.price)}</span>

        {state.action === 'add' && (
          <button
            type="button"
            onClick={() => onAdd(item)}
            aria-label={`Agregar ${item.name} al pedido`}
            className="min-h-11 min-w-11 rounded-lg bg-emerald-700 text-xl font-semibold text-white"
          >
            +
          </button>
        )}

        {state.action === 'unavailable' && (
          <span className="font-medium text-gray-700">Agotado</span>
        )}

        {state.action === 'consult-staff' && (
          <button
            type="button"
            onClick={() => setAsked(true)}
            className="min-h-11 rounded-lg border border-amber-700 px-3 text-sm font-medium text-amber-900"
          >
            Consultar con el personal
          </button>
        )}
      </div>

      {asked && (
        <p role="status" className="mt-2 text-sm text-gray-800">
          Pide ayuda a un miembro del personal. En esta demo el aviso no se envía.
        </p>
      )}
    </li>
  )
}
