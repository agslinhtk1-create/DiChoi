import { useState } from 'react'
import { useSettings, FONT_SIZE_LABELS, FontSize } from '../store/settingsStore'
import { useTripStore } from '../store/tripStore'

const SIZES: FontSize[] = ['xs', 's', 'm', 'l', 'xl']

export default function SettingsButton() {
  const { fontSize, setFontSize } = useSettings()
  const { trips, importTrips } = useTripStore()
  const [open, setOpen] = useState(false)

  const exportJSON = () => {
    const data = JSON.stringify({ trips }, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `di-choi-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string)
        if (parsed.trips && Array.isArray(parsed.trips)) {
          importTrips(parsed.trips)
          alert('Đã khôi phục dữ liệu!')
        } else {
          alert('File không hợp lệ')
        }
      } catch {
        alert('File không hợp lệ')
      }
    }
    reader.readAsText(file)
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="settings-btn" aria-label="Cài đặt">
        ⚙️
      </button>

      {open && (
        <div className="modal-overlay" onClick={() => setOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Cài đặt</h2>

            <div>
              <p style={{ fontWeight: 700, marginBottom: 8 }}>Cỡ chữ</p>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gap: 8,
                margin: '14px 0',
              }}>
                {SIZES.map(s => (
                  <button
                    key={s}
                    onClick={() => setFontSize(s)}
                    className={`size-opt ${fontSize === s ? 'active' : ''}`}
                    style={{ padding: '12px 4px', fontSize: '0.85rem' }}
                  >
                    {FONT_SIZE_LABELS[s]}
                  </button>
                ))}
              </div>
              <p className="text-sub">
                Xem trước: Đây là chữ cỡ {FONT_SIZE_LABELS[fontSize].toLowerCase()}
              </p>
            </div>

            <div style={{ marginTop: 20 }}>
              <p style={{ fontWeight: 700, marginBottom: 8 }}>Dữ liệu</p>
              <button onClick={exportJSON} className="btn-secondary" style={{ marginBottom: 8 }}>
                📤 Xuất backup JSON
              </button>
              <label className="btn-secondary" style={{ display: 'block', textAlign: 'center', cursor: 'pointer' }}>
                📥 Khôi phục từ JSON
                <input type="file" accept=".json" onChange={importJSON} style={{ display: 'none' }} />
              </label>
            </div>

            <button onClick={() => setOpen(false)} className="btn-primary" style={{ marginTop: 20 }}>
              Đóng
            </button>
          </div>
        </div>
      )}
    </>
  )
}
