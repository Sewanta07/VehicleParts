import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import Layout from '../../components/Layout'
import { getRegularCustomers, getHighSpenders, getPendingCredits } from '../../services/customerReportService'
import { Link } from 'react-router-dom'

const CustomerReports = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('regulars')
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchReport = async (type) => {
    setLoading(true)
    setError('')
    try {
      let res;
      if (type === 'regulars') res = await getRegularCustomers()
      else if (type === 'highSpenders') res = await getHighSpenders()
      else if (type === 'pendingCredits') res = await getPendingCredits()
      
      setData(res.data)
    } catch (err) {
      console.error(err)
      setError(err.response?.data?.message || 'Failed to load report data.')
      setData([])
    }
    setLoading(false)
  }

  useEffect(() => { fetchReport(activeTab) }, [activeTab])

  const tabs = [
    { id: 'regulars', label: '🔄 Regular Customers', desc: 'Customers with 5+ purchases' },
    { id: 'highSpenders', label: '💰 High Spenders', desc: 'Top 10 by total spent' },
    { id: 'pendingCredits', label: '⚠️ Pending Credits', desc: 'Customers with outstanding balance' }
  ]

  return (
    <Layout role={user?.role}>
      <div style={{ padding: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem', color: '#1e293b' }}>
          📊 Customer Reports
        </h1>
        <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Analyze customer purchase patterns and credit status</p>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '0.75rem 1.25rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer',
                fontWeight: 600, fontSize: '0.875rem', transition: 'all 0.2s',
                background: activeTab === tab.id ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)' : '#f1f5f9',
                color: activeTab === tab.id ? '#fff' : '#475569',
                boxShadow: activeTab === tab.id ? '0 4px 12px rgba(59,130,246,0.3)' : 'none'
              }}>
              {tab.label}
            </button>
          ))}
        </div>

        <p style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '1rem' }}>
          {tabs.find(t => t.id === activeTab)?.desc}
        </p>

        {/* Results Table */}
        {error && <p style={{ color:'red', background:'#fff0f0', padding:'10px', borderRadius:6 }}>{error}</p>}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>Loading...</div>
        ) : data.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8', background: '#f8fafc', borderRadius: '0.75rem' }}>
            No data found for this report type.
          </div>
        ) : (
          <div style={{ overflowX: 'auto', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  <th style={thStyle}>Name</th>
                  <th style={thStyle}>Phone</th>
                  {activeTab === 'regulars' && <th style={thStyle}>Total Visits</th>}
                  {activeTab === 'regulars' && <th style={thStyle}>Last Visit</th>}
                  
                  {activeTab === 'highSpenders' && <th style={thStyle}>Total Spent</th>}
                  {activeTab === 'highSpenders' && <th style={thStyle}>Total Invoices</th>}
                  
                  {activeTab === 'pendingCredits' && <th style={thStyle}>Email</th>}
                  {activeTab === 'pendingCredits' && <th style={thStyle}>Credit Balance</th>}
                  {activeTab === 'pendingCredits' && <th style={thStyle}>Days Overdue</th>}
                  <th style={thStyle}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((c, i) => (
                  <tr key={c.customerId || i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={tdStyle}><strong>{c.fullName}</strong></td>
                    <td style={tdStyle}>{c.phone}</td>
                    
                    {activeTab === 'regulars' && <td style={tdStyle}>{c.totalVisits}</td>}
                    {activeTab === 'regulars' && <td style={tdStyle}>{new Date(c.lastVisit).toLocaleDateString()}</td>}

                    {activeTab === 'highSpenders' && <td style={{ ...tdStyle, color: '#059669', fontWeight: 600 }}>Rs. {c.totalSpent?.toLocaleString()}</td>}
                    {activeTab === 'highSpenders' && <td style={tdStyle}>{c.totalInvoices}</td>}

                    {activeTab === 'pendingCredits' && <td style={tdStyle}>{c.email}</td>}
                    {activeTab === 'pendingCredits' && <td style={{ ...tdStyle, color: '#ef4444', fontWeight: 700 }}>Rs. {c.creditBalance?.toLocaleString()}</td>}
                    {activeTab === 'pendingCredits' && <td style={{ ...tdStyle, color: '#ef4444' }}>{c.daysOverdue} days</td>}
                    
                    <td style={tdStyle}>
                      <Link to={`/staff/customer/${c.customerId}/history`} className="btn btn-secondary btn-sm" style={{ textDecoration: 'none', background:'transparent', color:'#0C447C', border:'1px solid #0C447C', padding:'6px 12px', borderRadius:6, cursor:'pointer', fontSize:12 }}>
                        View History
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  )
}

const thStyle = { padding: '0.75rem 1rem', textAlign: 'left', fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0' }
const tdStyle = { padding: '0.75rem 1rem', color: '#334155' }

export default CustomerReports
