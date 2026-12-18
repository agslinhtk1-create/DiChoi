import { useState, useEffect, useRef } from 'react'
import { Trip, Expense } from '../domain/types'
import { useTripStore } from '../store/tripStore'

type Props = {
  trip: Trip
  editing?: Expense | null
  onDone?: () => void
}

function parseDate(input: string): string | undefined {
  const trimmed = input.trim()
  if (!trimmed) return undefined
  const parts = trimmed.split('/')
  if (parts.length !== 3) return undefined
  const [d, m, y] = parts
  if (!d || !m || !y) return undefined
  const day = d.padStart(2, '0')
  const month = m.padStart(2, '0')
  const year = y.length === 2 ? '20' + y : y
  if (parseInt(day) < 1 || parseInt(day) > 31) return undefined
  if (parseInt(month) < 1 || parseInt(month) > 12) return undefined
  return `${year}-${month}-${day}`
}

function formatDate(d?: string): string {
  if (!d) return ''
  const [y, m, day] = d.split('-')
  if (!y || !m || !day) return d
  return `${day}/${m}/${y}`
}

export default function ExpenseForm({ trip, editing, onDone }: Props) {
  const addExpense = useTripStore(s => s.addExpense)
  const updateExpense = useTripStore(s => s.updateExpense)

  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState(trip.baseCurrency)
  const [rate, setRate] = useState('1')
  const [categoryId, setCategoryId] = useState(trip.categories[0]?.id || 'food')
  const [paidBy, setPaidBy] = useState(trip.representatives[0]?.id || '')
  const [note, setNote] = useState('')
  const [dateText, setDateText] = useState('')
  const datePickerRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing) {
      setTitle(editing.title)
      setAmount(String(editing.amount))
      setCurrency(editing.currency)
      setRate(String(editing.exchangeRate))
      setCategoryId(editing.categoryId)
      setPaidBy(editing.paidByRepId)
      setNote(editing.note || '')
      setDateText(formatDate(editing.date))
    } else {
      setTitle('')
      setAmount('')
      setCurrency(trip.baseCurrency)
      setRate('1')
      setCategoryId(trip.categories[0]?.id || 'food')
      setPaidBy(trip.representatives[0]?.id || '')
      setNote('')
      setDateText('')
    }
  }, [editing, trip])

  const category = trip.categories.find(c => c.id === categoryId)
  const isPersonal = category?.type === 'personal'
  const sameCurrency = currency === trip.baseCurrency

  // Khi chọn từ lịch → điền vào ô text dạng dd/mm/yyyy
  const handlePickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value // yyyy-mm-dd
    if (val) setDateText(formatDate(val))
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const amt = parseFloat(amount)
    if (!title.trim()) return alert('Nhập tên khoản chi')
    if (!amt || !paidBy) return alert('Nhập số tiền và chọn người trả')

    const parsedDate = parseDate(dateText)
    if (dateText.trim() && !parsedDate) {
      return alert('Ngày không hợp lệ! Nhập theo dạng dd/mm/yyyy (vd: 25/12/2026)')
    }

    const exRate = sameCurrency ? 1 : parseFloat(rate) || 1

    const payload = {
      title: title.trim(),
      amount: amt,
      currency,
      exchangeRate: exRate,
      amountInBase: amt * exRate,
      categoryId,
      date: parsedDate,
      paidByRepId: paidBy,
      splitType: (isPersonal ? 'personal' : 'shared') as 'personal' | 'shared',
      note: note || undefined,
    }

    if (editing) {
      updateExpense(trip.id, editing.id, payload)
      onDone?.()
    } else {
      addExpense(trip.id, payload)
    }
    setTitle(''); setAmount(''); setNote(''); setDateText('')
  }

  return (
    <form onSubmit={submit} className="card">
      <h2>{editing ? 'Sửa khoản chi' : 'Thêm khoản chi'}</h2>

      <input
        placeholder="Tên khoản chi (vd: Ăn hải sản)"
        value={title}
        onChange={e => setTitle(e.target.value)}
        style={{ fontWeight: 700 }}
      />

      <input
        placeholder="Số tiền"
        type="number"
        inputMode="decimal"
        value={amount}
        onChange={e => setAmount(e.target.value)}
        className="mt"
        style={{ fontSize: '1.3rem', fontWeight: 700 }}
      />

      <div className="row mt">
        <input
          placeholder="Tiền tệ"
          value={currency}
          onChange={e => setCurrency(e.target.value.toUpperCase())}
        />
        {!sameCurrency && (
          <input
            placeholder="Tỷ giá → base"
            type="number"
            inputMode="decimal"
            value={rate}
            onChange={e => setRate(e.target.value)}
          />
        )}
      </div>

      <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="mt">
        {trip.categories.map(c => (
          <option key={c.id} value={c.id}>
            {c.name}{c.type === 'personal' ? ' (cá nhân)' : ''}
          </option>
        ))}
      </select>

      <select value={paidBy} onChange={e => setPaidBy(e.target.value)} className="mt">
        {trip.representatives.map(r => (
          <option key={r.id} value={r.id}>
            {r.name} ({r.memberCount} người)
          </option>
        ))}
      </select>

      {/* Ô ngày: gõ tay + nút lịch */}
      <div className="row mt" style={{ alignItems: 'stretch' }}>
        <input
          type="text"
          inputMode="numeric"
          placeholder="dd/mm/yyyy"
          value={dateText}
          onChange={e => setDateText(e.target.value)}
          style={{ flex: 1 }}
        />
        <button
          type="button"
          onClick={() => datePickerRef.current?.showPicker?.()}
          className="btn-secondary"
          style={{
            width: 60,
            minWidth: 60,
            padding: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.3rem',
          }}
          aria-label="Chọn từ lịch"
        >
          📅
        </button>
        {/* Input date ẩn để mở lịch */}
        <input
          ref={datePickerRef}
          type="date"
          value={parseDate(dateText) || ''}
          onChange={handlePickerChange}
          style={{
            position: 'absolute',
            opacity: 0,
            width: 1,
            height: 1,
            pointerEvents: 'none',
          }}
          tabIndex={-1}
          aria-hidden="true"
        />
      </div>

      <input
        placeholder="Ghi chú (tùy chọn)"
        value={note}
        onChange={e => setNote(e.target.value)}
        className="mt"
      />

      {isPersonal && (
        <p className="text-sub" style={{ marginTop: 8, background: 'var(--mint-50)', padding: 10, borderRadius: 10 }}>
          Khoản cá nhân — không tính vào công nợ
        </p>
      )}

      <div className="row mt">
        <button type="submit" className="btn-primary">
          {editing ? '💾 Lưu thay đổi' : '➕ Thêm khoản chi'}
        </button>
        {editing && (
          <button type="button" className="btn-secondary" onClick={onDone}>
            Hủy
          </button>
        )}
      </div>
    </form>
  )
}
