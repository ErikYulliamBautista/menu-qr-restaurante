import { formatPrice } from '../utils/menu'

interface CartButtonProps {
  count: number
  total: number
  warning?: boolean
  onClick: () => void
}

export function CartButton({ count, total, warning = false, onClick }: CartButtonProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 border-t border-gray-200 bg-white p-3">
      <div className="mx-auto max-w-md">
        <button
          type="button"
          onClick={onClick}
          className={`flex min-h-11 w-full items-center justify-between rounded-lg px-4 font-semibold text-white ${
            warning ? 'bg-amber-700' : 'bg-emerald-700'
          }`}
        >
          <span>
            {warning ? '⚠️ ' : '🛒 '}Ver pedido ({count})
            {warning && <span className="sr-only">: hay platos en conflicto con tus alergias</span>}
          </span>
          <span>{formatPrice(total)}</span>
        </button>
      </div>
    </div>
  )
}
