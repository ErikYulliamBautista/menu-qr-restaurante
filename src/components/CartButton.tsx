import { formatPrice } from '../utils/menu'

interface CartButtonProps {
  count: number
  total: number
  onClick: () => void
}

export function CartButton({ count, total, onClick }: CartButtonProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 border-t border-gray-200 bg-white p-3">
      <div className="mx-auto max-w-md">
        <button
          type="button"
          onClick={onClick}
          className="flex min-h-11 w-full items-center justify-between rounded-lg bg-emerald-700 px-4 font-semibold text-white"
        >
          <span>🛒 Ver pedido ({count})</span>
          <span>{formatPrice(total)}</span>
        </button>
      </div>
    </div>
  )
}
