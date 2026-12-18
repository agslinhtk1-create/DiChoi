import { downloadFile } from '../utils/download'
import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTripStore } from '../store/tripStore'
import CategorySummary from '../components/CategorySummary'
import SettlementTable from '../components/SettlementTable'
import PersonalTable from '../components/PersonalTable'
import * as XLSX from 'xlsx'

function fmtDate(d?: string): string {
  if (!d) return ''
  const [y, m, day] = d.split('-')
  return `${day}/${m}/${y}`
}

export default function Summary() {
  const { id } = useParams()
  const trip = useTripStore(s => s.trips.find(t => t.id === id))
  const [tab, setTab] = useState<'summary' | 'settle' | 'personal'>('summary')

  if (!trip) return <div style={{ padding: 16 }}>Không tìm thấy</div>

  const exportExcel = () => {
    const wb = XLSX.utils.book_new()

    const ws1 = XLSX.utils.json_to_sheet(
      trip.representatives.map(r => ({
        'Đại diện': r.name,
        'Số người': r.memberCount,
        'Loại': r.type === 'subgroup' ? 'Đoàn nhỏ' : 'Cá nhân',
      }))
    )
    XLSX.utils.book_append_sheet(wb, ws1, 'Đại diện')

    const ws2 = XLSX.utils.json_to_sheet(
      trip.expenses.map(e => {
        const rep = trip.representatives.find(r => r.id === e.paidByRepId)
        const cat = trip.categories.find(c => c.id === e.categoryId)
        return {
          'Ngày': e.date ? (() => { const [y,m,d] = e.date.split('-'); return `${d}/${m}/${y}` })() : '',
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
    XLSX.utils.book_append_sheet(wb, ws2, 'Khoản chi')

    const ws3 = XLSX.utils.json_to_sheet(
      trip.expenses
        .filter(e => e.splitType === 'shared')
        .reduce((acc, e) => {
          const cat = trip.categories.find(c => c.id === e.categoryId)
          const found = acc.find(a => a['Hạng mục'] === cat?.name)
          if (found) found['Tổng chi'] += e.amountInBase
          else acc.push({ 'Hạng mục': cat?.name || '', 'Tổng chi': e.amountInBase, '/người': 0 })
          return acc
        }, [] as any[])
        .map(r => ({ ...r, '/người': r['Tổng chi'] / trip.totalPeople }))
    )
    XLSX.utils.book_append_sheet(wb, ws3, 'Tổng theo hạng mục')

    const filename = `di-choi-${trip.name}-${new Date().toISOString().slice(0, 10)}.xlsx`
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'base64' })
    downloadFile(wbout, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', filename)
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 16, paddingBottom: 80 }}>
      <Link to={`/trip/${trip.id}`} style={{ textDecoration: 'none' }}>
        <button className="back">← Quay lại</button>
      </Link>

      <h1>Tổng kết</h1>
      <p className="text-sub" style={{ marginBottom: 20 }}>{trip.name}</p>

      <div className="tabs">
        <button className={`tab ${tab === 'summary' ? 'active' : ''}`} onClick={() => setTab('summary')}>
          Tổng quan
        </button>
        <button className={`tab ${tab === 'settle' ? 'active' : ''}`} onClick={() => setTab('settle')}>
          Ai trả ai
        </button>
        <button className={`tab ${tab === 'personal' ? 'active' : ''}`} onClick={() => setTab('personal')}>
          Cá nhân
        </button>
      </div>

      {tab === 'summary' && <CategorySummary trip={trip} />}
      {tab === 'settle' && <SettlementTable trip={trip} />}
      {tab === 'personal' && <PersonalTable trip={trip} />}

      <button onClick={exportExcel} className="btn-secondary" style={{ marginTop: 16 }}>
        📊 Xuất Excel
      </button>
    </div>
  )
}
