import { useEffect, useMemo, useState } from 'react'
import Layout from '../../components/Layout'
import { getMyHistory } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

export default function PurchaseHistory() {
  const { user } = useAuth()
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await getMyHistory()
        setInvoices(res.data.invoices || [])
      } catch (err) {
        setError('Failed to load data. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const totalSpent = useMemo(
    () => `Rs ${invoices.reduce((sum, inv) => sum + (inv.finalAmount || 0), 0).toFixed(2)}`,
    [invoices]
  )

  return (
    <Layout title="Purchase History" subtitle="View all your past purchases and invoices.">
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {/* Summary */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:16, marginBottom:24 }}>
        <div className="stat-card">
          <div className="stat-label">Total Invoices</div>
          <div className="stat-value" style={{ fontSize:22 }}>{invoices.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Spent</div>
          <div className="stat-value" style={{ fontSize:22, color:'#4F46E5' }}>{totalSpent}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending</div>
          <div className="stat-value" style={{ fontSize:22, color:'#F59E0B' }}>{invoices.filter(i => !i.isPaid).length}</div>
        </div>
      </div>

      {/* Invoice Table */}
      <div className="card" style={{ padding:0 }}>
        <div style={{ padding:'16px 24px', borderBottom:'1px solid #F3F4F6', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <h4 style={{ margin:0 }}>All Invoices</h4>
          <div className="search-bar">
            <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input placeholder="Search invoices..." style={{ width:220, paddingLeft:34, padding:'7px 12px 7px 34px', border:'1.5px solid #E5E7EB', borderRadius:8, fontSize:12, background:'#F9FAFB' }} />
          </div>
        </div>
        <div className="table-container" style={{ border:'none' }}>
          <table>
            <thead><tr><th>Invoice</th><th>Date</th><th>Items</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              {!loading && invoices.map(inv => (
                <tr key={inv.id}>
                  <td style={{ fontWeight:500, color:'#4F46E5' }}>INV-{inv.id}</td>
                  <td style={{ color:'#6B7280' }}>{new Date(inv.date).toLocaleDateString()}</td>
                  <td style={{ fontSize:13 }}>{(inv.items || []).map((item) => `${item.part?.name || item.partName || item.partId} x${item.quantity}`).join(', ')}</td>
                  <td style={{ fontWeight:500 }}>Rs {(inv.finalAmount || 0).toFixed(2)}</td>
                  <td><span className={`badge ${inv.isPaid ? 'badge-success':'badge-warning'}`}>{inv.isPaid ? 'Paid' : 'Pending'}</span></td>
                </tr>
              ))}
              {!loading && invoices.length === 0 && <tr><td colSpan={5}><p>No data found.</p></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  )
}
