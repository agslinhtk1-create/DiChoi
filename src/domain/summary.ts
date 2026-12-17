import { Trip, Expense } from './types'

export function totalShared(trip: Trip): number {
  return trip.expenses
    .filter(e => e.splitType === 'shared')
    .reduce((s, e) => s + e.amountInBase, 0)
}

export function avgPerPerson(trip: Trip): number {
  if (trip.totalPeople === 0) return 0
  return totalShared(trip) / trip.totalPeople
}

export type CategorySummaryRow = {
  categoryId: string
  categoryName: string
  total: number
  perPerson: number
}

export function categorySummary(trip: Trip): CategorySummaryRow[] {
  const shared = trip.expenses.filter(e => e.splitType === 'shared')
  const map = new Map<string, number>()
  shared.forEach(e => {
    map.set(e.categoryId, (map.get(e.categoryId) || 0) + e.amountInBase)
  })
  const rows: CategorySummaryRow[] = []
  trip.categories
    .filter(c => c.type === 'shared')
    .forEach(c => {
      const total = map.get(c.id) || 0
      if (total > 0) {
        rows.push({
          categoryId: c.id,
          categoryName: c.name,
          total,
          perPerson: trip.totalPeople ? total / trip.totalPeople : 0,
        })
      }
    })
  return rows
}

export function personalExpenses(trip: Trip): Expense[] {
  return trip.expenses.filter(e => e.splitType === 'personal')
}
