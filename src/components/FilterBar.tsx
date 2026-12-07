import { DIETARY_KEYS, DIETARY_LABELS } from '../data/dietary'
import {
  EMPTY_FILTERS,
  hasActiveFilters,
  setQuery,
  toggleDietaryFilter,
  type MenuFilters,
} from '../utils/filters'

interface FilterBarProps {
  filters: MenuFilters
  onChange: (filters: MenuFilters) => void
  resultCount: number
  totalCount: number
}

export function FilterBar({ filters, onChange, resultCount, totalCount }: FilterBarProps) {
  const active = hasActiveFilters(filters)

  return (
    <section
      aria-label="Buscar y filtrar el menú"
      className="space-y-2 border-b border-gray-200 bg-white px-4 py-3"
    >
      <div>
        <label htmlFor="menu-search" className="sr-only">
          Buscar plato
        </label>
        <input
          id="menu-search"
          type="search"
          value={filters.query}
          onChange={(event) => onChange(setQuery(filters, event.target.value))}
          placeholder="Buscar plato..."
          autoComplete="off"
          className="min-h-11 w-full rounded-lg border border-gray-300 px-3"
        />
      </div>

      <div role="group" aria-label="Filtros dietéticos" className="flex flex-wrap gap-2">
        {DIETARY_KEYS.map((key) => {
          const pressed = filters.dietary.includes(key)
          return (
            <button
              key={key}
              type="button"
              aria-pressed={pressed}
              onClick={() => onChange(toggleDietaryFilter(filters, key))}
              className={`min-h-11 rounded-full border px-4 font-medium ${
                pressed
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-gray-300 bg-white text-gray-900'
              }`}
            >
              {pressed ? '✓ ' : ''}
              {DIETARY_LABELS[key]}
            </button>
          )
        })}
        {active && (
          <button
            type="button"
            onClick={() => onChange(EMPTY_FILTERS)}
            className="min-h-11 rounded-full px-3 font-medium text-emerald-800 underline"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      <p role="status" className="min-h-5 text-sm text-gray-700">
        {active ? `Mostrando ${resultCount} de ${totalCount} platos` : ''}
      </p>
      <p className="text-xs text-gray-600">
        Los filtros son preferencias y no reemplazan tu declaración de alergias. Un plato vegano
        puede contener alérgenos.
      </p>
    </section>
  )
}
