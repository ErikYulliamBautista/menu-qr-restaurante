/**
 * Returns the allergens that a dish contains AND the diner declared.
 * The result keeps the dish's order and has no duplicates.
 */
export function findAllergenConflicts(
  itemAllergens: readonly string[],
  declaredAllergens: readonly string[],
): string[] {
  const declared = new Set(declaredAllergens)
  return [...new Set(itemAllergens)].filter((allergen) => declared.has(allergen))
}

export function hasAllergenConflict(
  itemAllergens: readonly string[],
  declaredAllergens: readonly string[],
): boolean {
  return findAllergenConflicts(itemAllergens, declaredAllergens).length > 0
}
