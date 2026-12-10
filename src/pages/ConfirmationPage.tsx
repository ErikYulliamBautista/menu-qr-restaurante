import { useEffect, useRef, useState } from 'react'
import { allergenLabel } from '../data/allergens'
import { ORDER_STATUSES, ORDER_STATUS_LABELS } from '../data/orderStatus'
import type { Order } from '../data/types'
import { formatPrice } from '../utils/menu'

interface ConfirmationPageProps {
  order: Order
  onBack: () => void
}

export function ConfirmationPage({ order, onBack }: ConfirmationPageProps) {
  const [asked, setAsked] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)

  // New screen: move the focus to its heading so keyboard and screen reader users start there
  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  const currentIndex = ORDER_STATUSES.indexOf(order.status)
  const allergySummary =
    order.allergies.allergens.length === 0
      ? 'ninguna'
      : order.allergies.allergens.map(allergenLabel).join(', ')

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-gray-50">
      <header className="border-b border-gray-200 bg-white px-4 py-3 text-center">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-bold text-emerald-800 outline-none"
        >
          ✓ ¡Pedido enviado!
        </h1>
        <p className="mt-1 text-gray-800">
          Pedido #{order.number} · Mesa {order.table}
        </p>
      </header>

      <main className="flex-1 space-y-4 px-4 py-4">
        <p className="rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-800">
          Demo: el pedido se guarda solo en este navegador y no llega a una cocina real.
        </p>

        <ol aria-label="Estado del pedido" className="grid grid-cols-3 gap-2 text-center text-sm">
          {ORDER_STATUSES.map((status, index) => {
            const reached = index <= currentIndex
            return (
              <li
                key={status}
                aria-current={index === currentIndex ? 'step' : undefined}
                className={`rounded-lg border px-1 py-2 ${
                  reached
                    ? 'border-emerald-700 bg-emerald-50 font-semibold'
                    : 'border-gray-300 bg-white text-gray-700'
                }`}
              >
                <span aria-hidden="true" className="block text-lg">
                  {reached ? '●' : '○'}
                </span>
                {ORDER_STATUS_LABELS[status]}
              </li>
            )
          })}
        </ol>

        <section
          aria-labelledby="allergies-title"
          className="rounded-xl border border-gray-200 bg-white p-3"
        >
          <h2 id="allergies-title" className="font-semibold">
            Alergias declaradas
          </h2>
          <p className="mt-1">{allergySummary}</p>
          {order.allergies.otherRestrictions !== '' && (
            <p className="mt-1 text-sm text-gray-700">
              Otras restricciones: {order.allergies.otherRestrictions} (no se verifican
              automáticamente)
            </p>
          )}
        </section>

        <section
          aria-labelledby="summary-title"
          className="rounded-xl border border-gray-200 bg-white p-3"
        >
          <h2 id="summary-title" className="font-semibold">
            Tu pedido
          </h2>
          <ul className="mt-2 space-y-2">
            {order.lines.map((item, index) => (
              <li key={`${item.itemId}-${index}`}>
                <div className="flex justify-between gap-3">
                  <span>
                    {item.quantity} × {item.name}
                  </span>
                  <span className="font-medium">{formatPrice(item.unitPrice * item.quantity)}</span>
                </div>
                {item.note !== '' && <p className="text-sm text-gray-700">Nota: {item.note}</p>}
              </li>
            ))}
          </ul>
          <p className="mt-3 flex justify-between border-t border-gray-200 pt-2 text-lg font-bold">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </p>
        </section>

        <p className="rounded-md bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-900">
          ⚠️ Esta app es informativa y no garantiza la ausencia total de trazas por contaminación
          cruzada. Si tu alergia es grave, confirma con el personal.
        </p>
      </main>

      <footer className="sticky bottom-0 space-y-2 border-t border-gray-200 bg-white p-4">
        <button
          type="button"
          onClick={() => setAsked(true)}
          className="min-h-11 w-full rounded-lg bg-emerald-700 px-4 font-semibold text-white"
        >
          Confirmar con el personal
        </button>
        {asked && (
          <p role="status" className="text-sm text-gray-800">
            Pide a un miembro del personal que confirme tu pedido y tus alergias. En esta demo el
            aviso no se envía.
          </p>
        )}
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 w-full rounded-lg border border-gray-300 bg-white px-4 font-medium"
        >
          Volver al menú
        </button>
      </footer>
    </div>
  )
}
