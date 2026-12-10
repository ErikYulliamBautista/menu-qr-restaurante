import { allergenLabel } from '../data/allergens'
import type { AllergyDeclaration } from '../data/types'
import { MAX_NOTE_LENGTH, MAX_QUANTITY, cartTotal, type ResolvedLine } from '../utils/cart'
import { formatPrice, getDishState } from '../utils/menu'
import { TableBadge } from '../components/TableBadge'
import type { CartConflict } from '../utils/cartConflicts'
import type { TableResult } from '../utils/table'
import { BLOCKER_MESSAGES, type SubmitBlocker } from '../utils/order'

interface CartPageProps {
  lines: ResolvedLine[]
  declaration: AllergyDeclaration
  table: TableResult
  conflicts: CartConflict[]
  blockers: SubmitBlocker[]
  onResolveConflicts: () => void
  onBack: () => void
  onChangeQuantity: (lineId: string, delta: number) => void
  onNoteChange: (lineId: string, note: string) => void
  onSubmit: () => void
}

const stepperButton =
  'flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-gray-300 bg-white text-xl font-semibold disabled:cursor-not-allowed disabled:text-gray-400'

export function CartPage({
  lines,
  declaration,
  table,
  onBack,
  conflicts,
  blockers,
  onResolveConflicts,
  onChangeQuantity,
  onNoteChange,
  onSubmit,
}: CartPageProps) {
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
        <h1 className="text-lg font-semibold">Tu pedido</h1>
        <div className="ml-auto">
          <TableBadge result={table} />
        </div>
      </header>

      {lines.length === 0 ? (
        <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
          <p className="text-lg">Tu pedido está vacío</p>
          <button
            type="button"
            onClick={onBack}
            className="min-h-11 rounded-lg bg-emerald-700 px-6 font-semibold text-white"
          >
            Volver al menú
          </button>
        </main>
      ) : (
        <>
          <main className="flex-1 space-y-3 px-4 py-4">
            {conflicts.length > 0 && (
              <div role="alert" className="rounded-md bg-amber-100 p-3 text-amber-900">
                <p className="font-semibold">
                  ⚠️{' '}
                  {conflicts.length === 1
                    ? '1 plato de tu pedido'
                    : `${conflicts.length} platos de tu pedido`}{' '}
                  contiene alérgenos que marcaste.
                </p>
                <button
                  type="button"
                  onClick={onResolveConflicts}
                  className="mt-2 min-h-11 rounded-lg bg-amber-700 px-4 font-semibold text-white"
                >
                  Resolver conflictos
                </button>
              </div>
            )}
            <ul className="space-y-3">
              {lines.map(({ line, item, subtotal }) => {
                const conflicts = getDishState(item, declaration.allergens).conflicts
                return (
                  <li key={line.id} className="rounded-xl border border-gray-200 bg-white p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-semibold">{item.name}</h2>
                        <p className="text-sm text-gray-700">{formatPrice(item.price)} c/u</p>
                      </div>
                      <p className="font-semibold">{formatPrice(subtotal)}</p>
                    </div>

                    {conflicts.length > 0 && (
                      <p className="mt-2 rounded-md bg-amber-100 px-2 py-1 text-sm font-semibold text-amber-900">
                        ⚠️ Contiene: {conflicts.map(allergenLabel).join(', ')}. Quítalo del pedido o
                        consulta con el personal.
                      </p>
                    )}

                    <div className="mt-2 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onChangeQuantity(line.id, -1)}
                        aria-label={
                          line.quantity === 1
                            ? `Quitar ${item.name} del pedido`
                            : `Quitar una unidad de ${item.name}`
                        }
                        className={stepperButton}
                      >
                        −
                      </button>
                      <span aria-live="polite" className="min-w-6 text-center font-semibold">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onChangeQuantity(line.id, 1)}
                        disabled={line.quantity >= MAX_QUANTITY}
                        aria-label={`Agregar una unidad de ${item.name}`}
                        className={stepperButton}
                      >
                        +
                      </button>
                    </div>

                    <label htmlFor={`note-${line.id}`} className="mt-2 block text-sm font-medium">
                      Nota para {item.name} (opcional)
                    </label>
                    <textarea
                      id={`note-${line.id}`}
                      value={line.note}
                      onChange={(event) => onNoteChange(line.id, event.target.value)}
                      maxLength={MAX_NOTE_LENGTH}
                      rows={2}
                      placeholder="Ej.: sin cebolla"
                      className="mt-1 w-full rounded-lg border border-gray-300 p-2"
                    />
                  </li>
                )
              })}
            </ul>
            <p className="text-sm text-gray-600">
              Las notas no reemplazan tu declaración de alergias.
            </p>
          </main>

          <footer className="sticky bottom-0 space-y-2 border-t border-gray-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold">Total</span>
              <span className="text-lg font-bold">{formatPrice(cartTotal(lines))}</span>
            </div>
            {blockers.length > 0 && (
              <ul id="submit-blockers" className="space-y-1 text-sm text-amber-900">
                {blockers.map((blocker) => (
                  <li key={blocker}>⚠️ {BLOCKER_MESSAGES[blocker]}</li>
                ))}
              </ul>
            )}
            <button
              type="button"
              onClick={onSubmit}
              disabled={blockers.length > 0}
              aria-describedby={blockers.length > 0 ? 'submit-blockers' : undefined}
              className="min-h-11 w-full rounded-lg bg-emerald-700 px-4 font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
            >
              Enviar pedido
            </button>
          </footer>
        </>
      )}
    </div>
  )
}
