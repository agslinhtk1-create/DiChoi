import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTripStore } from '../store/tripStore'
import { totalShared } from '../domain/summary'

const fmt = (n: number) => Math.round(n).toLocaleString('vi-VN') + 'đ'

export default function TripList() {
  const { trips, addTrip, deleteTrip, updateTrip } = useTripStore()
  const [name, setName] = useState('')
  const [people, setPeople] = useState('')
  const [cur, setCur] = useState('VND')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editPeople, setEditPeople] = useState('')
  const [editCur, setEditCur] = useState('')

  const create = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !people) return
    addTrip(name, parseInt(people), cur)
    setName(''); setPeople('')
  }

  const startEdit = (t: any) => {
    setEditingId(t.id)
    setEditName(t.name)
    setEditPeople(String(t.totalPeople))
    setEditCur(t.baseCurrency)
  }

  const saveEdit = () => {
    if (!editName || !editPeople) return
    updateTrip(editingId!, {
      name: editName,
      totalPeople: parseInt(editPeople),
      baseCurrency: editCur.toUpperCase() || 'VND',
    })
    setEditingId(null)
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 16, paddingBottom: 80 }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ fontSize: '3rem' }}>🐸✈️🌿</div>
        <h1 style={{ marginBottom: 4 }}>Đi chơi</h1>
        <p className="text-sub">Ví du lịch nhỏ xinh của bạn</p>
      </div>

      <form onSubmit={create} className="card">
        <h2>Chuyến đi mới</h2>
        <input
          placeholder="Tên chuyến đi (vd: Đà Nẵng 2026)"
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <div className="row mt">
          <input
            type="number"
            inputMode="numeric"
            placeholder="Số người"
            value={people}
            onChange={e => setPeople(e.target.value)}
          />
          <input
            placeholder="Tiền tệ"
            value={cur}
            onChange={e => setCur(e.target.value.toUpperCase())}
          />
        </div>
        <button type="submit" className="btn-primary mt">
          ✨ Tạo chuyến đi
        </button>
      </form>

      {trips.length === 0 ? (
        <div className="mint-card" style={{ textAlign: 'center', padding: 32 }}>
          <div style={{ fontSize: '3rem', marginBottom: 8 }}>🌱</div>
          <p className="text-sub">Chưa có chuyến đi nào</p>
          <p className="text-sub">Tạo chuyến đi đầu tiên ở trên nhé!</p>
        </div>
      ) : (
        <div>
          <h2 style={{ marginBottom: 12 }}>Chuyến đi của mình</h2>
          {trips.map(t => (
            <div key={t.id} className="mint-card" style={{ marginBottom: 14 }}>
              {editingId === t.id ? (
                <div>
                  <h2 style={{ marginBottom: 8 }}>Sửa chuyến đi</h2>
                  <input
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    placeholder="Tên chuyến đi"
                  />
                  <div className="row mt">
                    <input
                      type="number"
                      inputMode="numeric"
                      value={editPeople}
                      onChange={e => setEditPeople(e.target.value)}
                      placeholder="Số người"
                    />
                    <input
                      value={editCur}
                      onChange={e => setEditCur(e.target.value.toUpperCase())}
                      placeholder="Tiền tệ"
                    />
                  </div>
                  <div className="row mt">
                    <button className="btn-primary" onClick={saveEdit}>💾 Lưu</button>
                    <button className="btn-secondary" onClick={() => setEditingId(null)}>Hủy</button>
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <Link to={`/trip/${t.id}`} style={{ textDecoration: 'none', color: 'inherit', flex: 1 }}>
                      <h2 style={{ marginBottom: 4 }}>{t.name}</h2>
                      <p className="text-sub">{t.totalPeople} người · {t.expenses.length} khoản chi</p>
                    </Link>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        onClick={() => startEdit(t)}
                        className="icon-btn"
                        style={{ color: 'var(--mint-400)' }}
                        aria-label="Sửa"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => confirm('Xóa chuyến đi này?') && deleteTrip(t.id)}
                        className="icon-btn"
                        aria-label="Xóa"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                  <Link to={`/trip/${t.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div style={{ background: '#fff', borderRadius: 14, padding: 14 }}>
                      <p className="text-sub">Tổng chi phí</p>
                      <p className="money-medium">{fmt(totalShared(t))}</p>
                    </div>
                  </Link>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
