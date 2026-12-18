import { downloadFile } from '../utils/download'
import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTripStore } from '../store/tripStore'
import ExpenseForm from '../components/ExpenseForm'
import { Expense } from '../domain/types'
import * as XLSX from 'xlsx'

function formatDate(d?: string): string {
  if (!d) return ''
  const [y, m, day] = d.split('-')
  return `${day}/${m}/${y}`
}

export default function TripDetail() {
  const { id } = useParams()
  const trip = useTripStore(s => s.trips.find(t => t.id === id))
  const { addRep, removeRep, removeExpense } = useTripStore()
  const [repName, setRepName] = useState('')
  const [repCount, setRepCount] = useState('1')
  const [editing, setEditing] = useState<Expense | null>(null)

  if (!trip) return <div style={{ padding: 16 }}>Không tìm thấy chuyến đi</div>

  const declared = trip.representatives.reduce((s, r) => s + r.memberCount, 0)
  const remaining = trip.totalPeople - declared

  const addRepresentative = () => {
    if (!repName) return alert('Nhập tên đại diện')
    const count = parseInt(repCount) || 1
    if (declared + count > trip.totalPeople) {
      return alert(
        `Không thể thêm! Tổng người đã khai (${declared}) + ${count} vượt quá số người đoàn (${trip.totalPeople}). Còn lại: ${remaining} người.`
      )
    }
    addRep(trip.id, {
      name: repName,
      memberCount: count,
      type: count > 1 ? 'subgroup' : 'solo',
    })
    setRepName(''); setRepCount('1')
  }

  const exportExcel = () => {
    const fmtDate = (d?: string) => {
      if (!d) return ''
      const [y, m, day] = d.split('-')
      return `${day}/${m}/${y}`
    }

    const wb = XLSX.utils.book_new()

    // Sheet 1: Khoản chi
    const ws1 = XLSX.utils.json_to_sheet(
      trip.expenses.map(e => {
        const rep = trip.representatives.find(r => r.id === e.paidByRepId)
        const cat = trip.categories.find(c => c.id === e.categoryId)
        return {
          'Ngày': fmtDate(e.date),
          'Tên khoản chi': e.title,
          'Hạng mục': cat?.name || '',
          'Số tiền': e.amount,
          'Tiền tệ': e.currency,
          'Tỷ giá': e.exchangeRate,
          'Quy đổi': e.amountInBase,
          'Người trả': rep?.name || '',
          'Loại': e.splitType === 'shared' ? 'Chung' : 'Cá nhân',
          'Ghi chú': e.note || '',
        }
      })
    )
    XLSX.utils.book_append_sheet(wb, ws1, 'Khoản chi')

    // Sheet 2: Tổng theo hạng mục
    const byCategory = new Map<string, number>()
    trip.expenses
      .filter(e => e.splitType === 'shared')
      .forEach(e => {
        const cat = trip.categories.find(c => c.id === e.categoryId)
        const name = cat?.name || 'Khác'
        byCategory.set(name, (byCategory.get(name) || 0) + e.amountInBase)
      })

    const totalSharedAmount = Array.from(byCategory.values()).reduce((s, n) => s + n, 0)

    const ws2Rows: any[] = Array.from(byCategory.entries()).map(([name, total]) => ({
      'Hạng mục': name,
      'Tổng chi': total,
      '/người': trip.totalPeople ? total / trip.totalPeople : 0,
    }))
    ws2Rows.push({
      'Hạng mục': 'TỔNG',
      'Tổng chi': totalSharedAmount,
      '/người': trip.totalPeople ? totalSharedAmount / trip.totalPeople : 0,
    })

    const ws2 = XLSX.utils.json_to_sheet(ws2Rows)
    XLSX.utils.book_append_sheet(wb, ws2, 'Tổng theo hạng mục')

    const filename = `di-choi-${trip.name}-${new Date().toISOString().slice(0, 10)}.xlsx`
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'base64' })
    downloadFile(wbout, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', filename)
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 16, paddingBottom: 80 }}>
      <Link to="/" style={{ textDecoration: 'none' }}>
        <button className="back">← Danh sách</button>
      </Link>

      <h1>{trip.name}</h1>
      <p className="text-sub" style={{ marginBottom: 20 }}>
        {trip.totalPeople} người · {trip.baseCurrency} · Còn lại chưa khai: {remaining}
      </p>

      <div className="card">
        <h2>Đại diện chi tiêu</h2>
        <p className="text-sub" style={{ marginBottom: 12 }}>
          Người đứng ra trả tiền (đoàn nhỏ hoặc cá nhân)
        </p>

        <input
          placeholder="Tên đại diện (vd: Mẹ An)"
          value={repName}
          onChange={e => setRepName(e.target.value)}
        />
        <div className="row mt">
          <input
            type="number"
            inputMode="numeric"
            min="1"
            max={remaining || 1}
            placeholder="Số người"
            value={repCount}
            onChange={e => setRepCount(e.target.value)}
          />
          <button onClick={addRepresentative} className="btn-primary">
            Thêm
          </button>
        </div>

        <div className="mt">
          {trip.representatives.length === 0 ? (
            <p className="empty">Chưa có đại diện nào</p>
          ) : (
            trip.representatives.map(r => (
              <div key={r.id} className="item">
                <div>
                  <span style={{ fontWeight: 700 }}>{r.name}</span>
                  <span className="text-sub">
                    {' '}· {r.memberCount} người ({r.type === 'subgroup' ? 'đoàn nhỏ' : 'cá nhân'})
                  </span>
                </div>
                <button onClick={() => removeRep(trip.id, r.id)} className="icon-btn">✕</button>
              </div>
            ))
          )}
        </div>
      </div>

      {trip.representatives.length > 0 && (
        <ExpenseForm trip={trip} editing={editing} onDone={() => setEditing(null)} />
      )}

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 style={{ marginBottom: 0 }}>Lịch sử chi tiêu ({trip.expenses.length})</h2>
          {trip.expenses.length > 0 && (
            <button
              onClick={exportExcel}
              className="btn-secondary"
              style={{ width: 'auto', padding: '8px 14px', fontSize: '0.9rem' }}
            >
              📊 Xuất Excel
            </button>
          )}
        </div>

        {trip.expenses.length === 0 ? (
          <p className="empty">Chưa có khoản chi nào</p>
        ) : (
          trip.expenses.map(e => {
            const rep = trip.representatives.find(r => r.id === e.paidByRepId)
            const cat = trip.categories.find(c => c.id === e.categoryId)
            const dateStr = formatDate(e.date)
            return (
              <div key={e.id} className="item">
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{e.title}</div>
                  <div className="text-sub">
                    {cat?.name} · {Math.round(e.amountInBase).toLocaleString('vi-VN')}đ
                  </div>
                  <div className="text-sub">
                    {rep?.name || '?'}
                    {dateStr ? ` · ${dateStr}` : ''}
                    {e.splitType === 'personal' ? ' · cá nhân' : ''}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <button
                    onClick={() => {
                      setEditing(e)
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                    className="icon-btn"
                    style={{ color: 'var(--mint-400)' }}
                  >
                    ✏️
                  </button>
                  <button onClick={() => removeExpense(trip.id, e.id)} className="icon-btn">✕</button>
                </div>
              </div>
            )
          })
        )}
      </div>

      <Link to={`/trip/${trip.id}/summary`} style={{ textDecoration: 'none' }}>
        <button className="btn-primary" style={{ fontSize: '1.1rem', padding: 16 }}>
          📊 Xem tổng kết
        </button>
      </Link>
    </div>
  )
}
