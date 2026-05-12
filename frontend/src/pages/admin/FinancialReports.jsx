import { useMemo, useState } from 'react'
import Layout from '../../components/Layout'
import { getFinancialReport } from '../../services/api'

export default function FinancialReports() {
  const [type, setType] = useState('daily')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [report, setReport] = useState(null)

  const generate = async () => {
    setLoading(true)
    setError('')
    try {
      const params = type === 'daily'
        ? { type, date }
        : type === 'monthly'
          ? { type, year: Number(year), month: Number(month) }
          : { type, year: Number(year) }
      const res = await getFinancialReport(params)
      setReport(res.data)
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to generate financial report')
    } finally {
      setLoading(false)
    }
  }

  const topParts = report?.topSellingParts || []
  const breakdown = report?.revenueBreakdown || []
  const maxBreakdown = useMemo(() => Math.max(1, ...breakdown.map((x) => Number(x.amount || x.revenue || 0))), [breakdown])

  return (
    <Layout title="Financial Reports" subtitle="Track your revenue, expenses, and profit margins.">
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          {['daily', 'monthly', 'yearly'].map((t) => (
            <button key={t} className={`btn ${type === t ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setType(t)}>
              {t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'end', flexWrap: 'wrap' }}>
          {type === 'daily' && (
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label>Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          )}
          {type === 'monthly' && (
            <>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label>Month</label>
                <input type="number" min={1} max={12} value={month} onChange={(e) => setMonth(e.target.value)} />
              </div>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label>Year</label>
                <input type="number" min={2020} value={year} onChange={(e) => setYear(e.target.value)} />
              </div>
            </>
          )}
          {type === 'yearly' && (
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label>Year</label>
              <input type="number" min={2020} value={year} onChange={(e) => setYear(e.target.value)} />
            </div>
          )}
          <button className="btn btn-primary" onClick={generate} disabled={loading}>
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
        </div>
        {error && <div style={{ color: '#DC2626', fontSize: 13, marginTop: 10 }}>{error}</div>}
        {!error && report?.message && (
          <div style={{ color: report?.hasData ? '#059669' : '#6B7280', fontSize: 13, marginTop: 10 }}>
            {report.message}
          </div>
        )}
      </div>

      <div className="stats-grid" style={{ marginBottom:24 }}>
        {[
          { label: 'Total Revenue', value: `Rs ${Number(report?.totalRevenue || 0).toFixed(2)}`, color: '#10B981' },
          { label: 'Total Invoices', value: String(report?.totalInvoices || 0), color: '#4F46E5' },
          { label: 'Total Discount', value: `Rs ${Number(report?.totalDiscountsGiven || 0).toFixed(2)}`, color: '#F59E0B' },
          { label: 'Items Sold', value: String(topParts.reduce((sum, x) => sum + Number(x.quantitySold || 0), 0)), color: '#8B5CF6' }
        ].map(c => (
          <div key={c.label} className="stat-card">
            <div className="stat-label">{c.label}</div>
            <div className="stat-value" style={{ color:c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom:24 }}>
        <div className="card-header">
          <h4 style={{ margin:0 }}>Revenue Breakdown ({report?.period || '-'})</h4>
        </div>
        <div style={{ display:'flex', alignItems:'flex-end', gap:16, height:200, padding:'0 8px' }}>
          {breakdown.length === 0 && <div style={{ color: '#6B7280', fontSize: 13 }}>No sales data found for this period.</div>}
          {breakdown.map((d, i) => (
            <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
              <div style={{ width:'70%', height:`${(Number(d.amount || d.revenue || 0)/maxBreakdown)*170}px`, borderRadius:'4px 4px 0 0', background:'linear-gradient(180deg, #4F46E5, #7C3AED)', minHeight:4 }}/>
              <span style={{ fontSize:10, color:'#9CA3AF' }}>{d.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h4 style={{ margin: 0 }}>Top Selling Parts</h4>
        </div>
        <div className="table-container" style={{ border: 'none' }}>
          <table>
            <thead>
              <tr><th>Rank</th><th>Part</th><th>Qty Sold</th><th>Revenue</th></tr>
            </thead>
            <tbody>
              {topParts.length === 0 && <tr><td colSpan={4}>No part sales in this period.</td></tr>}
              {topParts.map((p, i) => (
                <tr key={`${p.partName}-${i}`}>
                  <td>{i + 1}</td>
                  <td>{p.partName}</td>
                  <td>{p.quantitySold}</td>
                  <td>Rs {Number(p.revenue || 0).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  )
}
