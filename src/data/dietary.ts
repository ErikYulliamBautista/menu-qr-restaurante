export const DIETARY_KEYS = ['vegan', 'vegetarian', 'gluten_free'] as const

export type DietaryKey = (typeof DIETARY_KEYS)[number]
