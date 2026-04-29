import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { getInvoices, getSummaryReport } from '../../services/api'

export default function AdminDashboard() {
  const [summary, setSummary] = useState({ totalCustomers: 0, totalSales: 0, lowStockItems: [] })
  const [recentSales, setRecentSales] = useState([])

  useEffect(() => {
    const load = async () => {
      try {
        const [summaryRes, invoicesRes] = await Promise.all([getSummaryReport(), getInvoices()])
        setSummary(summaryRes.data)
        setRecentSales((invoicesRes.data || []).slice(0, 5))
      } catch {
        setRecentSales([])
      }
    }
    load()
  }, [])

  const lowStock = summary.lowStockItems?.length
    ? summary.lowStockItems.map((x) => ({ name: x.name, stock: x.stockQuantity, min: 10 }))
    : []

  return (
    <Layout title="Dashboard" subtitle="Welcome back! Here's an overview of your business.">
      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Revenue', value: `Rs ${Number(summary.totalSales || 0).toFixed(2)}` },
          { label: 'Total Customers', value: String(summary.totalCustomers || 0) },
          { label: 'Low Stock Parts', value: String(summary.lowStockCount || 0) },
          { label: 'Recent Invoices', value: String(recentSales.length) }
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Sales Chart */}
        <div className="card">
          <div className="card-header">
            <h4 style={{ margin: 0 }}>Sales Overview</h4>
            <span style={{ fontSize: 12, color: '#9CA3AF' }}>Last 7 months</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 180, padding: '0 8px' }}>
            {(recentSales.length ? recentSales.map((x) => Math.min(100, Math.max(8, Number(x.finalAmount || 0) / 100))) : [10, 10, 10, 10, 10]).map((h, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <div style={{
                  width: '100%', height: `${h}%`, borderRadius: '6px 6px 0 0',
                  background: i === 6 ? 'linear-gradient(180deg, #4F46E5, #7C3AED)' : '#E0E7FF',
                  transition: 'all 0.3s', minHeight: 8
                }}/>
                <span style={{ fontSize: 10, color: '#9CA3AF' }}>
                  {recentSales[i] ? `INV-${recentSales[i].id}` : '-'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="card">
          <div className="card-header">
            <h4 style={{ margin: 0 }}>Low Stock Alerts</h4>
            <span className="badge badge-warning">{lowStock.length} items</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {lowStock.length === 0 && <div style={{ fontSize: 13, color: '#6B7280' }}>No low stock items.</div>}
            {lowStock.map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#111827' }}>{item.name}</div>
                  <div style={{ fontSize: 11, color: '#9CA3AF' }}>Min: {item.min}</div>
                </div>
                <span className="badge badge-error">{item.stock} left</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Sales */}
      <div className="card">
        <div className="card-header">
          <h4 style={{ margin: 0 }}>Recent Sales</h4>
          <button className="btn btn-secondary btn-sm">View All</button>
        </div>
        <div className="table-container" style={{ border: 'none' }}>
          <table>
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentSales.map(sale => (
                <tr key={sale.id}>
                  <td style={{ fontWeight: 500, color: '#4F46E5' }}>{sale.id}</td>
                  <td>{sale.customer?.fullName || 'N/A'}</td>
                  <td style={{ fontWeight: 500 }}>Rs {Number(sale.finalAmount || 0).toFixed(2)}</td>
                  <td style={{ color: '#6B7280' }}>{new Date(sale.date || sale.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge ${sale.isPaid ? 'badge-success' : 'badge-warning'}`}>
                      {sale.isPaid ? 'Completed' : 'Pending'}
                    </span>
                  </td>
                </tr>
              ))}
              {recentSales.length === 0 && (
                <tr><td colSpan={5}>No recent sales found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  )
}
