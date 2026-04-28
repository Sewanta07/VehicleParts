import Layout from '../../components/Layout'

export default function CustomerDashboard() {
  return (
    <Layout title="My Dashboard" subtitle="Welcome back! Here's your vehicle overview.">
      {/* Profile Card */}
      <div className="card" style={{ marginBottom:20 }}>
        <div style={{ display:'flex', alignItems:'center', gap:20 }}>
          <div style={{ width:64, height:64, borderRadius:16, background:'linear-gradient(135deg, #10B981, #059669)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:26, fontWeight:700, color:'#fff' }}>S</div>
          <div style={{ flex:1 }}>
            <h3 style={{ margin:0, fontSize:18 }}>Sewanta Luitel</h3>
            <p style={{ margin:'4px 0 0', fontSize:13 }}>sewanta07@gmail.com · 9890909090</p>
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
              <div style={{ fontSize:14, fontWeight:500, marginTop:2 }}>Toyota Corolla</div>
            </div>
            <div style={{ background:'#F9FAFB', borderRadius:10, padding:12 }}>
              <div style={{ fontSize:11, color:'#9CA3AF' }}>Number</div>
              <div style={{ fontSize:14, fontWeight:500, marginTop:2 }}>BA 1 PA 2345</div>
            </div>
            <div style={{ background:'#F9FAFB', borderRadius:10, padding:12 }}>
              <div style={{ fontSize:11, color:'#9CA3AF' }}>Model Year</div>
              <div style={{ fontSize:14, fontWeight:500, marginTop:2 }}>2020</div>
            </div>
            <div style={{ background:'#F9FAFB', borderRadius:10, padding:12 }}>
              <div style={{ fontSize:11, color:'#9CA3AF' }}>Last Service</div>
              <div style={{ fontSize:14, fontWeight:500, marginTop:2 }}>Apr 15, 2026</div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div className="stat-card">
            <div className="stat-label">Total Purchases</div>
            <div className="stat-value" style={{ fontSize:22 }}>8</div>
            <div className="stat-trend up">↑ 2 this month</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Spent</div>
            <div className="stat-value" style={{ fontSize:22, color:'#4F46E5' }}>Rs 24,500</div>
            <div style={{ fontSize:12, color:'#9CA3AF', marginTop:4 }}>Since Jan 2026</div>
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
          {[
            { id:'INV-001', date:'Apr 28, 2026', items:'Brake Pad Set x2, Oil Filter', amount:'Rs 5,450' },
            { id:'INV-002', date:'Mar 15, 2026', items:'Timing Belt', amount:'Rs 3,200' },
          ].map(p => (
            <div key={p.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 14px', background:'#F9FAFB', borderRadius:10 }}>
              <div>
                <div style={{ fontSize:13, fontWeight:500, color:'#4F46E5' }}>{p.id}</div>
                <div style={{ fontSize:12, color:'#6B7280', marginTop:2 }}>{p.items}</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:14, fontWeight:600 }}>{p.amount}</div>
                <div style={{ fontSize:11, color:'#9CA3AF' }}>{p.date}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}
