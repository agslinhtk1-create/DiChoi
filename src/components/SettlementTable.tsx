import { Trip } from '../domain/types'
import { computeBalances, settle } from '../domain/settlement'

const fmt = (n: number) => Math.round(n).toLocaleString('vi-VN') + 'đ'

export default function SettlementTable({ trip }: { trip: Trip }) {
  const balances = computeBalances(trip)
  const txs = settle(balances)

  return (
    <div className="card">
      <h2>Công nợ theo đại diện</h2>
      <div className="tbl-scroll">
        <table className="tbl-wide">
          <thead>
            <tr>
              <th>Đại diện</th>
              <th className="right">Ng</th>
              <th className="right">Đã trả</th>
              <th className="right">Chịu</th>
              <th className="right">Balance</th>
            </tr>
          </thead>
          <tbody>
            {balances.map(b => (
              <tr key={b.repId} className={b.isVirtual ? 'muted' : ''}>
                <td>{b.name}</td>
                <td className="right">{b.memberCount}</td>
                <td className="right">{fmt(b.paid)}</td>
                <td className="right">{fmt(b.owed)}</td>
                <td className={`right ${b.balance >= 0 ? 'pos' : 'neg'}`}>
                  {b.balance >= 0 ? '+' : ''}{fmt(b.balance)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 style={{ marginTop: 24 }}>Ai trả ai</h2>
      {txs.length === 0 ? (
        <p className="empty">Không có giao dịch cần settle 🎉</p>
      ) : (
        <div className="tbl-scroll">
          <table className="tbl-wide">
            <thead>
              <tr>
                <th>Từ</th>
                <th>Đến</th>
                <th className="right">Số tiền</th>
              </tr>
            </thead>
            <tbody>
              {txs.map((tx, i) => (
                <tr key={i}>
                  <td>{tx.from}</td>
                  <td>{tx.to}</td>
                  <td className="right pos">{fmt(tx.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
