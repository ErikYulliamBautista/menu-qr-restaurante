import type { TableResult } from '../utils/table'

export function TableBadge({ result }: { result: TableResult }) {
  if (result.status === 'valid') {
    return (
      <p className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-900">
        Mesa {result.table}
      </p>
    )
  }
  return (
    <p className="shrink-0 rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-900">
      Sin mesa
    </p>
  )
}
