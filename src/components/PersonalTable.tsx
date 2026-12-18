import { Trip } from '../domain/types'
import { personalExpenses } from '../domain/summary'

const fmt = (n: number) => Math.round(n).toLocaleString('vi-VN') + 'đ'

function formatDate(d?: string): string {
  if (!d) return ''
  const [y, m, day] = d.split('-')
  return `${day}/${m}/${y}`
}

export default function PersonalTable({ trip }: { trip: Trip }) {
  const list = personalExpenses(trip)
  const repMap = new Map(trip.representatives.map(r => [r.id, r.name]))

  if (list.length === 0) {
    return (
      <div className="card">
        <h2>Chi cá nhân / Mua quà</h2>
        <p className="empty">Chưa có khoản nào</p>
      </div>
    )
  }

  // Nhóm theo người
  const byPerson = new Map<string, typeof list>()
  list.forEach(e => {
    const key = repMap.get(e.paidByRepId) || '—'
    if (!byPerson.has(key)) byPerson.set(key, [])
    byPerson.get(key)!.push(e)
  })

  return (
    <div className="card">
      <h2>Chi cá nhân / Mua quà</h2>

      {Array.from(byPerson.entries()).map(([personName, expenses]) => {
        const total = expenses.reduce((s, e) => s + e.amountInBase, 0)
        return (
          <div key={personName} style={{ marginBottom: 20 }}>
            <div style={{
              background: 'var(--mint-50)',
              padding: '12px 16px',
              borderRadius: '12px 12px 0 0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontWeight: 700,
            }}>
              <span>{personName}</span>
              <span style={{ color: 'var(--mint-400)' }}>Tổng: {fmt(total)}</span>
            </div>
            <div className="tbl-scroll" style={{ borderRadius: '0 0 12px 12px' }}>
              <table className="tbl-wide">
                <thead>
                  <tr>
                    <th>Ngày</th>
                    <th className="right">Số tiền</th>
                    <th>Tên khoản chi</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map(e => (
                    <tr key={e.id}>
                      <td>{formatDate(e.date) || '—'}</td>
                      <td className="right">{fmt(e.amountInBase)}</td>
                      <td>{e.title}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      })}
    </div>
  )
}
