import type { AllergenKey } from './allergens'

export interface Category {
  id: string
  name: string
}

export interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  category: string
  image: string
  dietary: string[]
  allergens: string[]
  available: boolean
}

export interface Menu {
  categories: Category[]
  items: MenuItem[]
}

export interface AllergyDeclaration {
  allergens: AllergenKey[]
  otherRestrictions: string
}

export interface CartLine {
  id: string
  itemId: string
  quantity: number
  note: string
}
