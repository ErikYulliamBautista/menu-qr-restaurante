import type { TableResult } from '../utils/table'

export function TableNotice({ result }: { result: TableResult }) {
  if (result.status === 'valid') return null

  const problem =
    result.status === 'missing' ? 'No detectamos tu mesa.' : 'El número de mesa no es válido.'

  return (
    <div role="alert" className="bg-amber-100 px-4 py-2 text-sm text-amber-900">
      {problem} Escanea de nuevo el código QR de tu mesa para poder hacer pedidos.
    </div>
  )
}
