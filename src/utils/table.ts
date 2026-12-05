export const MAX_TABLE = 999

export type TableResult =
  { status: 'valid'; table: number } | { status: 'missing' } | { status: 'invalid' }

export function parseTable(search: string): TableResult {
  const values = new URLSearchParams(search).getAll('mesa')
  if (values.length === 0) return { status: 'missing' }
  // A repeated parameter is ambiguous: never guess which table the diner is at
  if (values.length > 1) return { status: 'invalid' }

  const raw = values[0].trim()
  if (raw === '') return { status: 'missing' }
  if (!/^\d{1,3}$/.test(raw)) return { status: 'invalid' }

  const table = Number(raw)
  return table >= 1 && table <= MAX_TABLE ? { status: 'valid', table } : { status: 'invalid' }
}
