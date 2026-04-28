import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { getSummaryReport } from '../../services/api'

const stats = [
  { label: 'Total Revenue', value: 'Rs 245,000', trend: '+12.5%', up: true, color: '#4F46E5', bg: '#EEF2FF',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg> },
  { label: 'Total Customers', value: '1,248', trend: '+8.2%', up: true, color: '#10B981', bg: '#ECFDF5',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
  { label: 'Parts in Stock', value: '3,672', trend: '-3.1%', up: false, color: '#F59E0B', bg: '#FFFBEB',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg> },
  { label: 'Monthly Sales', value: '186', trend: '+18.7%', up: true, color: '#8B5CF6', bg: '#F5F3FF',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8B5CF6" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg> },
]

const recentSales = [
  { id: 'INV-001', customer: 'Ram Sharma', amount: 'Rs 15,200', date: '2026-04-28', status: 'Completed' },
  { id: 'INV-002', customer: 'Sita Devi', amount: 'Rs 8,400', date: '2026-04-27', status: 'Completed' },
  { id: 'INV-003', customer: 'Hari Prasad', amount: 'Rs 22,100', date: '2026-04-27', status: 'Pending' },
  { id: 'INV-004', customer: 'Krishna Bahadur', amount: 'Rs 5,600', date: '2026-04-26', status: 'Completed' },
  { id: 'INV-005', customer: 'Gita Kumari', amount: 'Rs 12,800', date: '2026-04-26', status: 'Pending' },
]

const lowStock = [
  { name: 'Brake Pads (Toyota)', stock: 3, min: 10 },
  { name: 'Oil Filter (Universal)', stock: 5, min: 15 },
  { name: 'Air Filter (Suzuki)', stock: 2, min: 8 },
  { name: 'Spark Plug (Honda)', stock: 4, min: 12 },
]

export default function AdminDashboard() {
  const [summary, setSummary] = useState({ totalCustomers: 0, totalSales: 0, lowStockItems: [] })

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getSummaryReport()
        setSummary(res.data)
      } catch {
        // Keep fallback cards if API is unavailable.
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
        {[...stats.slice(0, 1),
          { ...stats[1], value: String(summary.totalCustomers || 0) },
          ...stats.slice(2, 3),
          { ...stats[3], value: `Rs ${Number(summary.totalSales || 0).toFixed(2)}` }
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon" style={{ background: s.bg }}>
              {s.icon}
            </div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
            <div className={`stat-trend ${s.up ? 'up' : 'down'}`}>
              {s.up ? '↑' : '↓'} {s.trend} from last month
            </div>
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
            {[65, 45, 75, 55, 85, 70, 90].map((h, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <div style={{
                  width: '100%', height: `${h}%`, borderRadius: '6px 6px 0 0',
                  background: i === 6 ? 'linear-gradient(180deg, #4F46E5, #7C3AED)' : '#E0E7FF',
                  transition: 'all 0.3s', minHeight: 8
                }}/>
                <span style={{ fontSize: 10, color: '#9CA3AF' }}>
                  {['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'][i]}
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
                  <td>{sale.customer}</td>
                  <td style={{ fontWeight: 500 }}>{sale.amount}</td>
                  <td style={{ color: '#6B7280' }}>{sale.date}</td>
                  <td>
                    <span className={`badge ${sale.status === 'Completed' ? 'badge-success' : 'badge-warning'}`}>
                      {sale.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  )
}
