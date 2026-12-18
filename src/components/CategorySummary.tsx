import { Trip } from '../domain/types'
import { categorySummary, avgPerPerson, totalShared } from '../domain/summary'

const fmt = (n: number) => Math.round(n).toLocaleString('vi-VN') + 'đ'

export default function CategorySummary({ trip }: { trip: Trip }) {
  const rows = categorySummary(trip)
  const total = totalShared(trip)
  const avg = avgPerPerson(trip)

  return (
    <div className="card">
      <h2>Chi phí theo hạng mục</h2>
      <div className="tbl-scroll">
        <table className="tbl-wide">
          <thead>
            <tr>
              <th>Hạng mục</th>
              <th className="right">Tổng chi</th>
              <th className="right">/người</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.categoryId}>
                <td>{r.categoryName}</td>
                <td className="right">{fmt(r.total)}</td>
                <td className="right" style={{ fontWeight: 700 }}>{fmt(r.perPerson)}</td>
              </tr>
            ))}
            <tr className="total-row">
              <td>TỔNG</td>
              <td className="right">{fmt(total)}</td>
              <td className="right" style={{ fontSize: '1.1rem' }}>{fmt(avg)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mint-card" style={{ marginTop: 16, textAlign: 'center' }}>
        <p className="text-sub">Trung bình mỗi người</p>
        <p className="money-big">{fmt(avg)}</p>
      </div>
    </div>
  )
}
