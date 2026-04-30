import { useEffect, useMemo, useState } from 'react'
import Layout from '../../components/Layout'
import { getMyAppointmentsHistory, getMyHistory, getMyProfile } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

export default function CustomerDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState({ customer: null, invoices: [], appointments: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [profileRes, invoiceRes, appointmentRes] = await Promise.all([
          getMyProfile(),
          getMyHistory(),
          getMyAppointmentsHistory()
        ])

        setData({
          customer: profileRes.data || null,
          invoices: Array.isArray(invoiceRes.data) ? invoiceRes.data : [],
          appointments: Array.isArray(appointmentRes.data) ? appointmentRes.data : []
        })
      } catch {
        setData({ customer: null, invoices: [], appointments: [] })
        setError('Failed to load data. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const totalSpent = useMemo(
    () => (data.invoices || []).reduce((sum, inv) => sum + (inv.finalAmount || 0), 0),
    [data.invoices]
  )

  const vehicle = data.customer?.vehicles?.[0]

  return (
    <Layout title="My Dashboard" subtitle="Welcome back! Here's your vehicle overview.">
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {/* Profile Card */}
      <div className="card" style={{ marginBottom:20 }}>
        <div style={{ display:'flex', alignItems:'center', gap:20 }}>
          <div style={{ width:64, height:64, borderRadius:16, background:'linear-gradient(135deg, #10B981, #059669)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:26, fontWeight:700, color:'#fff' }}>S</div>
          <div style={{ flex:1 }}>
            <h3 style={{ margin:0, fontSize:18 }}>{data.customer?.fullName || user?.fullName || 'Customer'}</h3>
            <p style={{ margin:'4px 0 0', fontSize:13 }}>{data.customer?.email || ''} {data.customer?.phone ? `· ${data.customer.phone}` : ''}</p>
            <span className="badge badge-customer" style={{ marginTop:6 }}>Customer</span>
          </div>
          <button className="btn btn-outline btn-sm">Edit Profile</button>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 }}>
        {/* Vehicle Card */}
        <div className="card">
          <div className="card-header">
            <h4 style={{ margin:0 }}>My Vehicle</h4>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2">
              <path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2"/>
              <circle cx="6.5" cy="16.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>
            </svg>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <div style={{ background:'#F9FAFB', borderRadius:10, padding:12 }}>
              <div style={{ fontSize:11, color:'#9CA3AF' }}>Vehicle</div>
              <div style={{ fontSize:14, fontWeight:500, marginTop:2 }}>{vehicle ? `${vehicle.make} ${vehicle.model}` : 'N/A'}</div>
            </div>
            <div style={{ background:'#F9FAFB', borderRadius:10, padding:12 }}>
              <div style={{ fontSize:11, color:'#9CA3AF' }}>Number</div>
              <div style={{ fontSize:14, fontWeight:500, marginTop:2 }}>{vehicle?.vehicleNumber || 'N/A'}</div>
            </div>
            <div style={{ background:'#F9FAFB', borderRadius:10, padding:12 }}>
              <div style={{ fontSize:11, color:'#9CA3AF' }}>Model Year</div>
              <div style={{ fontSize:14, fontWeight:500, marginTop:2 }}>{vehicle?.year || 'N/A'}</div>
            </div>
            <div style={{ background:'#F9FAFB', borderRadius:10, padding:12 }}>
              <div style={{ fontSize:11, color:'#9CA3AF' }}>Last Service</div>
              <div style={{ fontSize:14, fontWeight:500, marginTop:2 }}>{data.appointments[0]?.appointmentDate ? new Date(data.appointments[0].appointmentDate).toLocaleDateString() : 'No appointments'}</div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div className="stat-card">
            <div className="stat-label">Total Purchases</div>
            <div className="stat-value" style={{ fontSize:22 }}>{data.invoices.length}</div>
            <div className="stat-trend up">Invoices</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Spent</div>
            <div className="stat-value" style={{ fontSize:22, color:'#4F46E5' }}>Rs {totalSpent.toFixed(2)}</div>
            <div style={{ fontSize:12, color:'#9CA3AF', marginTop:4 }}>All time</div>
          </div>
        </div>
      </div>

      {/* Recent Purchases */}
      <div className="card">
        <div className="card-header">
          <h4 style={{ margin:0 }}>Recent Purchases</h4>
          <a href="/customer/history" style={{ fontSize:13, fontWeight:500 }}>View All →</a>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {(data.invoices || []).slice(0, 5).map((p) => (
            <div key={p.id || p.invoiceId} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 14px', background:'#F9FAFB', borderRadius:10 }}>
              <div>
                <div style={{ fontSize:13, fontWeight:500, color:'#4F46E5' }}>INV-{p.id || p.invoiceId}</div>
                <div style={{ fontSize:12, color:'#6B7280', marginTop:2 }}>
                  {(p.items || []).map((item) => `${item.part?.name || item.partName || item.partId} x${item.quantity}`).join(', ')}
                </div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:14, fontWeight:600 }}>Rs {(p.finalAmount || 0).toFixed(2)}</div>
                <div style={{ fontSize:11, color:'#9CA3AF' }}>{new Date(p.date || p.createdAt).toLocaleDateString()}</div>
              </div>
            </div>
          ))}
          {!loading && (!data.invoices || data.invoices.length === 0) && (
            <div style={{ fontSize: 13, color: '#6B7280' }}><p>No data found.</p></div>
          )}
        </div>
      </div>
    </Layout>
  )
}
