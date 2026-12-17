export type CategoryType = 'shared' | 'personal'

export type Category = {
  id: string
  name: string
  type: CategoryType
}

export type Representative = {
  id: string
  name: string
  memberCount: number
  type: 'subgroup' | 'solo'
}

export type Expense = {
  id: string
  title: string
  amount: number
  currency: string
  exchangeRate: number
  amountInBase: number
  categoryId: string
  date?: string
  paidByRepId: string
  splitType: CategoryType
  note?: string
}

export type Trip = {
  id: string
  name: string
  totalPeople: number
  baseCurrency: string
  representatives: Representative[]
  categories: Category[]
  expenses: Expense[]
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Ăn uống', type: 'shared' },
  { id: 'stay', name: 'Ở', type: 'shared' },
  { id: 'transport', name: 'Đi lại', type: 'shared' },
  { id: 'fun', name: 'Giải trí', type: 'shared' },
  { id: 'shop', name: 'Mua sắm chung', type: 'shared' },
  { id: 'personal', name: 'Cá nhân / Quà', type: 'personal' },
]