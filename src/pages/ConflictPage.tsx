import { useRef, useState } from 'react'
import { allergenLabel } from '../data/allergens'
import { TableBadge } from '../components/TableBadge'
import { TableNotice } from '../components/TableNotice'
import type { CartConflict } from '../utils/cartConflicts'
import type { TableResult } from '../utils/table'

interface ConflictPageProps {
  conflicts: CartConflict[]
  table: TableResult
  onRemove: (lineId: string) => void
  onEditAllergies: () => void
  onViewCart: () => void
  onBack: () => void
}

const secondaryButton =
  'min-h-11 w-full rounded-lg border border-gray-300 bg-white px-4 font-medium'

export function ConflictPage({
  conflicts,
  table,
  onRemove,
  onEditAllergies,
  onViewCart,
  onBack,
}: ConflictPageProps) {
  const [asked, setAsked] = useState<string[]>([])
  const headingRef = useRef<HTMLHeadingElement>(null)

  function handleRemove(lineId: string) {
    onRemove(lineId)
    // The pressed button disappears, so keyboard focus moves to the heading
    headingRef.current?.focus()
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-gray-50">
      <header className="flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-3">
        <h1 ref={headingRef} tabIndex={-1} className="text-lg font-semibold outline-none">
          Conflicto de alergia
        </h1>
        <div className="ml-auto">
          <TableBadge result={table} />
        </div>
      </header>
      <TableNotice result={table} />

      <main className="flex-1 space-y-3 px-4 py-4">
        {conflicts.length > 0 ? (
          <>
            <p
              role="alert"
              className="rounded-md bg-amber-100 px-3 py-2 font-semibold text-amber-900"
            >
              ⚠️{' '}
              {conflicts.length === 1
                ? 'Hay 1 plato en tu pedido'
                : `Hay ${conflicts.length} platos en tu pedido`}{' '}
              con alérgenos que marcaste. El pedido no se puede enviar hasta resolverlo.
            </p>

            <ul className="space-y-3">
              {conflicts.map(({ line, item, conflicts: shared }) => (
                <li key={line.id} className="rounded-xl border border-amber-500 bg-amber-50 p-3">
                  <h2 className="font-semibold">
                    {item.name}
                    {line.quantity > 1 ? ` (x${line.quantity})` : ''}
                  </h2>
                  <p className="mt-1 font-semibold text-amber-900">
                    ⚠️ Contiene: {shared.map(allergenLabel).join(', ')}
                  </p>
                  <div className="mt-3 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => handleRemove(line.id)}
                      aria-label={`Quitar del pedido: ${item.name}`}
                      className="min-h-11 rounded-lg bg-amber-700 px-4 font-semibold text-white"
                    >
                      Quitar del pedido
                    </button>
                    <button
                      type="button"
                      onClick={() => setAsked((current) => [...current, line.id])}
                      aria-label={`Hablar con el personal sobre ${item.name}`}
                      className={secondaryButton}
                    >
                      Hablar con el personal
                    </button>
                  </div>
                  {asked.includes(line.id) && (
                    <p role="status" className="mt-2 text-sm text-gray-800">
                      Busca a un miembro del personal. En esta demo el aviso no se envía y el
                      conflicto sigue activo hasta que quites el plato.
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div role="status" className="rounded-md bg-emerald-50 p-3 text-emerald-950">
            <p className="font-semibold">✓ Ningún plato de tu pedido coincide con tus alergias.</p>
            <p className="mt-1 text-sm">
              Esto no garantiza la ausencia de trazas. Si tu alergia es grave, confirma con el
              personal.
            </p>
          </div>
        )}
      </main>

      <footer className="sticky bottom-0 space-y-2 border-t border-gray-200 bg-white p-4">
        {conflicts.length > 0 ? (
          <button type="button" onClick={onEditAllergies} className={secondaryButton}>
            Editar mis alergias
          </button>
        ) : (
          <button
            type="button"
            onClick={onViewCart}
            className="min-h-11 w-full rounded-lg bg-emerald-700 px-4 font-semibold text-white"
          >
            Ver pedido
          </button>
        )}
        <button type="button" onClick={onBack} className={secondaryButton}>
          Volver al menú
        </button>
      </footer>
    </div>
  )
}
