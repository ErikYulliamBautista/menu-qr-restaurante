import type { Category, Menu, MenuItem } from '../data/types'
import { findAllergenConflicts } from './allergies'

export interface CategoryGroup {
  category: Category
  items: MenuItem[]
}

export type DishAction = 'add' | 'consult-staff' | 'unavailable'

export interface DishState {
  conflicts: string[]
  action: DishAction
}

export function groupByCategory(menu: Menu): CategoryGroup[] {
  return menu.categories
    .map((category) => ({
      category,
      items: menu.items.filter((item) => item.category === category.id),
    }))
    .filter((group) => group.items.length > 0)
}

// Conflicts are always reported, even for unavailable dishes
export function getDishState(item: MenuItem, declaredAllergens: readonly string[]): DishState {
  const conflicts = findAllergenConflicts(item.allergens, declaredAllergens)
  if (!item.available) return { conflicts, action: 'unavailable' }
  return { conflicts, action: conflicts.length > 0 ? 'consult-staff' : 'add' }
}

export function formatPrice(price: number): string {
  return `$${String(price).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`
}
export interface AllergenInfo {
  key: string
  conflict: boolean
}

export function describeAllergens(
  item: MenuItem,
  declaredAllergens: readonly string[],
): AllergenInfo[] {
  const conflicts = new Set(findAllergenConflicts(item.allergens, declaredAllergens))
  const infos = [...new Set(item.allergens)].map((key) => ({ key, conflict: conflicts.has(key) }))
  return [...infos.filter((info) => info.conflict), ...infos.filter((info) => !info.conflict)]
}
