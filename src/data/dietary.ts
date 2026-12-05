export const DIETARY_KEYS = ['vegan', 'vegetarian', 'gluten_free'] as const

export type DietaryKey = (typeof DIETARY_KEYS)[number]

export const DIETARY_LABELS: Record<DietaryKey, string> = {
  vegan: 'Vegano',
  vegetarian: 'Vegetariano',
  gluten_free: 'Sin gluten',
}

export function dietaryLabel(key: string): string {
  return (DIETARY_LABELS as Record<string, string>)[key] ?? key
}
