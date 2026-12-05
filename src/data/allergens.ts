export const ALLERGEN_KEYS = [
  'gluten',
  'crustaceans',
  'eggs',
  'fish',
  'peanuts',
  'soybeans',
  'milk',
  'tree_nuts',
  'celery',
  'mustard',
  'sesame',
  'sulphites',
  'lupin',
  'molluscs',
] as const

export type AllergenKey = (typeof ALLERGEN_KEYS)[number]

export const ALLERGEN_LABELS: Record<AllergenKey, string> = {
  gluten: 'Gluten',
  crustaceans: 'Crustáceos',
  eggs: 'Huevos',
  fish: 'Pescado',
  peanuts: 'Maní',
  soybeans: 'Soya',
  milk: 'Lácteos',
  tree_nuts: 'Frutos secos',
  celery: 'Apio',
  mustard: 'Mostaza',
  sesame: 'Sésamo',
  sulphites: 'Sulfitos',
  lupin: 'Altramuz',
  molluscs: 'Moluscos',
}

export function allergenLabel(key: string): string {
  return (ALLERGEN_LABELS as Record<string, string>)[key] ?? key
}
