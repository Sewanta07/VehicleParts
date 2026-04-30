import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import Layout from '../../components/Layout'
import { getInvoices, getSummaryReport } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

export default function AdminDashboard() {
  const { user } = useAuth()
  const [summary, setSummary] = useState({ totalCustomers: 0, totalSales: 0, lowStockItems: [] })
  const [recentSales, setRecentSales] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const [summaryRes, invoicesRes] = await Promise.all([getSummaryReport(), getInvoices()])
        setSummary(summaryRes.data)
        setRecentSales((invoicesRes.data || []).slice(0, 5))
      } catch {
        setRecentSales([])
        setError('Failed to load data. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const lowStock = summary.lowStockItems?.length
    ? summary.lowStockItems.map((x) => ({ name: x.name, stock: x.stockQuantity, min: 10 }))
    : []

  const chartData = recentSales.length > 0 
    ? recentSales.map(sale => ({ name: `INV-${sale.id}`, amount: Number(sale.finalAmount || 0) })).reverse()
    : Array.from({ length: 5 }).map((_, i) => ({ name: `No Data ${i+1}`, amount: 0 }))

  return (
    <Layout title="Dashboard" subtitle={`Welcome back, ${user?.fullName || 'User'}! Here's an overview of your business.`}>
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      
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
            <h4 style={{ margin: 0 }}>Recent Sales Overview</h4>
            <span style={{ fontSize: 12, color: '#9CA3AF' }}>Last 5 Invoices</span>
          </div>
          <div style={{ height: 220, width: '100%', marginTop: '16px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} tickFormatter={(val) => `Rs${val}`} />
                <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: 'var(--shadow-md)' }} />
                <Bar dataKey="amount" fill="var(--primary)" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="card">
          <div className="card-header">
            <h4 style={{ margin: 0 }}>Low Stock Alerts</h4>
            <span className="badge badge-warning">{lowStock.length} items</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {lowStock.length === 0 && !loading && <p>No data found.</p>}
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
              {recentSales.length === 0 && !loading && (
                <tr><td colSpan={5}><p>No data found.</p></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  )
}
