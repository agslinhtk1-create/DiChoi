import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Trip, DEFAULT_CATEGORIES, Representative, Expense } from '../domain/types'

type State = {
  trips: Trip[]
  addTrip: (name: string, totalPeople: number, baseCurrency: string) => string
  updateTrip: (id: string, patch: Partial<Trip>) => void
  deleteTrip: (id: string) => void
  addRep: (tripId: string, rep: Omit<Representative, 'id'>) => void
  removeRep: (tripId: string, repId: string) => void
  addExpense: (tripId: string, exp: Omit<Expense, 'id'>) => void
  updateExpense: (tripId: string, expId: string, patch: Partial<Expense>) => void
  removeExpense: (tripId: string, expId: string) => void
  importTrips: (trips: Trip[]) => void
}

const uid = () => Math.random().toString(36).slice(2, 10)

export const useTripStore = create<State>()(
  persist(
    (set) => ({
      trips: [],
      addTrip: (name, totalPeople, baseCurrency) => {
        const id = uid()
        set(s => ({
          trips: [
            ...s.trips,
            {
              id, name, totalPeople, baseCurrency,
              representatives: [],
              categories: DEFAULT_CATEGORIES,
              expenses: [],
            },
          ],
        }))
        return id
      },
      updateTrip: (id, patch) =>
        set(s => ({
          trips: s.trips.map(t => (t.id === id ? { ...t, ...patch } : t)),
        })),
      deleteTrip: (id) =>
        set(s => ({ trips: s.trips.filter(t => t.id !== id) })),
      addRep: (tripId, rep) =>
        set(s => ({
          trips: s.trips.map(t =>
            t.id === tripId
              ? { ...t, representatives: [...t.representatives, { ...rep, id: uid() }] }
              : t
          ),
        })),
      removeRep: (tripId, repId) =>
        set(s => ({
          trips: s.trips.map(t =>
            t.id === tripId
              ? { ...t, representatives: t.representatives.filter(r => r.id !== repId) }
              : t
          ),
        })),
      addExpense: (tripId, exp) =>
        set(s => ({
          trips: s.trips.map(t =>
            t.id === tripId
              ? { ...t, expenses: [...t.expenses, { ...exp, id: uid() }] }
              : t
          ),
        })),
      updateExpense: (tripId, expId, patch) =>
        set(s => ({
          trips: s.trips.map(t =>
            t.id === tripId
              ? {
                  ...t,
                  expenses: t.expenses.map(e =>
                    e.id === expId ? { ...e, ...patch } : e
                  ),
                }
              : t
          ),
        })),
      removeExpense: (tripId, expId) =>
        set(s => ({
          trips: s.trips.map(t =>
            t.id === tripId
              ? { ...t, expenses: t.expenses.filter(e => e.id !== expId) }
              : t
          ),
        })),
      importTrips: (trips) => set({ trips }),
    }),
    { name: 'di-choi-v2' }
  )
)