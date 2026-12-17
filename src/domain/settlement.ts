import { Trip } from './types'
import { avgPerPerson } from './summary'

export type BalanceRow = {
  repId: string
  name: string
  memberCount: number
  paid: number
  owed: number
  balance: number
  isVirtual?: boolean
}

export type SettlementTx = {
  from: string
  to: string
  amount: number
}

export function computeBalances(trip: Trip): BalanceRow[] {
  const avg = avgPerPerson(trip)
  const paidMap = new Map<string, number>()
  trip.expenses
    .filter(e => e.splitType === 'shared')
    .forEach(e => {
      paidMap.set(e.paidByRepId, (paidMap.get(e.paidByRepId) || 0) + e.amountInBase)
    })

  const rows: BalanceRow[] = trip.representatives.map(r => {
    const paid = paidMap.get(r.id) || 0
    const owed = r.memberCount * avg
    return {
      repId: r.id,
      name: r.name,
      memberCount: r.memberCount,
      paid,
      owed,
      balance: paid - owed,
    }
  })

  const declared = trip.representatives.reduce((s, r) => s + r.memberCount, 0)
  const remaining = trip.totalPeople - declared
  if (remaining > 0) {
    const owed = remaining * avg
    rows.push({
      repId: 'remaining',
      name: 'Người còn lại',
      memberCount: remaining,
      paid: 0,
      owed,
      balance: -owed,
      isVirtual: true,
    })
  }
  return rows
}

export function settle(balances: BalanceRow[]): SettlementTx[] {
  const creditors = balances
    .filter(b => b.balance > 0.5)
    .map(b => ({ name: b.name, amt: b.balance }))
    .sort((a, b) => b.amt - a.amt)
  const debtors = balances
    .filter(b => b.balance < -0.5)
    .map(b => ({ name: b.name, amt: -b.balance }))
    .sort((a, b) => b.amt - a.amt)

  const txs: SettlementTx[] = []
  let i = 0, j = 0
  while (i < creditors.length && j < debtors.length) {
    const pay = Math.min(creditors[i].amt, debtors[j].amt)
    txs.push({ from: debtors[j].name, to: creditors[i].name, amount: pay })
    creditors[i].amt -= pay
    debtors[j].amt -= pay
    if (creditors[i].amt < 0.5) i++
    if (debtors[j].amt < 0.5) j++
  }
  return txs
}
