import { useState } from 'react'
import { ALLERGEN_KEYS, ALLERGEN_LABELS } from '../data/allergens'
import type { AllergyDeclaration } from '../data/types'
import { TableBadge } from '../components/TableBadge'
import { TableNotice } from '../components/TableNotice'
import type { TableResult } from '../utils/table'
import {
  EMPTY_SELECTION,
  buildDeclaration,
  canContinue,
  selectionFromDeclaration,
  toggleAllergen,
  toggleNoAllergies,
} from '../utils/allergySelection'

interface AllergyPageProps {
  initial: AllergyDeclaration | null
  table: TableResult
  onConfirm: (declaration: AllergyDeclaration) => void
  onCancel?: () => void
}

const optionClasses =
  'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-gray-300 bg-white px-3 py-2 ' +
  'has-[:checked]:border-emerald-600 has-[:checked]:bg-emerald-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-600'

export function AllergyPage({ initial, table, onConfirm, onCancel }: AllergyPageProps) {
  const [selection, setSelection] = useState(() =>
    initial ? selectionFromDeclaration(initial) : EMPTY_SELECTION,
  )
  const [otherRestrictions, setOtherRestrictions] = useState(initial?.otherRestrictions ?? '')

  const ready = canContinue(selection)

  function handleContinue() {
    const declaration = buildDeclaration(selection, otherRestrictions)
    if (declaration) onConfirm(declaration)
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-gray-50">
      <header className="flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Volver al menú"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-xl"
          >
            ←
          </button>
        )}
        <h1 className="text-lg font-semibold">Alergias e intolerancias</h1>
        <div className="ml-auto">
          <TableBadge result={table} />
        </div>
      </header>
      <TableNotice result={table} />
      <main className="flex-1 space-y-4 px-4 py-4">
        <p className="text-gray-700">
          Cuéntanos qué no puedes comer. Te avisaremos en cada plato que lo contenga.
        </p>

        <label className={optionClasses}>
          <input
            type="checkbox"
            checked={selection.noAllergies}
            onChange={() => setSelection(toggleNoAllergies(selection))}
            className="size-5 accent-emerald-600"
          />
          <span className="font-medium">No tengo alergias</span>
        </label>

        <fieldset>
          <legend className="mb-2 font-medium">Selecciona tus alergias</legend>
          <div className="grid grid-cols-2 gap-2">
            {ALLERGEN_KEYS.map((key) => (
              <label key={key} className={optionClasses}>
                <input
                  type="checkbox"
                  checked={selection.allergens.includes(key)}
                  onChange={() => setSelection(toggleAllergen(selection, key))}
                  className="size-5 accent-emerald-600"
                />
                <span>{ALLERGEN_LABELS[key]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="other-restrictions" className="mb-1 block font-medium">
            Otras restricciones (opcional)
          </label>
          <textarea
            id="other-restrictions"
            value={otherRestrictions}
            onChange={(event) => setOtherRestrictions(event.target.value)}
            maxLength={300}
            rows={3}
            className="w-full rounded-lg border border-gray-300 bg-white p-3"
          />
          <p className="mt-1 text-sm text-gray-600">
            Cocina verá este texto, pero la app no lo compara automáticamente con los platos.
          </p>
        </div>
      </main>

      <footer className="sticky bottom-0 space-y-2 border-t border-gray-200 bg-white p-4">
        {!ready && (
          <p role="status" className="text-center text-sm text-gray-600">
            Elige una opción para continuar.
          </p>
        )}
        <button
          type="button"
          onClick={handleContinue}
          disabled={!ready}
          className="min-h-11 w-full rounded-lg bg-emerald-700 px-4 font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
        >
          Continuar
        </button>
      </footer>
    </div>
  )
}
