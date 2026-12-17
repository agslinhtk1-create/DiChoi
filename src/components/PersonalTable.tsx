import { Trip } from '../domain/types'
import { personalExpenses } from '../domain/summary'

const fmt = (n: number) => Math.round(n).toLocaleString('vi-VN') + 'đ'

export default function PersonalTable({ trip }: { trip: Trip }) {
  const list = personalExpenses(trip)
  const repMap = new Map(trip.representatives.map(r => [r.id, r.name]))

  return (
    <div className="card">
      <h2>Chi cá nhân / Mua quà</h2>
      {list.length === 0 ? (
        <p className="empty">Chưa có khoản nào</p>
      ) : (
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>
                <th>Người</th>
                <th>Ngày</th>
                <th className="right">Số tiền</th>
                <th>Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              {list.map(e => (
                <tr key={e.id}>
                  <td>{repMap.get(e.paidByRepId) || '—'}</td>
                  <td>{e.date}</td>
                  <td className="right">{fmt(e.amountInBase)}</td>
                  <td>{e.note || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
