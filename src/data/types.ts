import type { AllergenKey } from './allergens'

export type OrderStatus = 'received' | 'preparing' | 'ready'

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

export interface OrderLine {
  itemId: string
  name: string
  unitPrice: number
  quantity: number
  note: string
  allergens: string[]
}

export interface Order {
  number: number
  table: number
  createdAt: string
  lines: OrderLine[]
  allergies: AllergyDeclaration
  total: number
  status: OrderStatus
}
