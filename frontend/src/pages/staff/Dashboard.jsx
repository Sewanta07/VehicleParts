import Layout from '../../components/Layout'

const quickActions = [
  { label:'Register Customer', desc:'Add a new customer', path:'/staff/register-customer', color:'#4F46E5', bg:'#EEF2FF',
    icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg> },
  { label:'Create Invoice', desc:'New sale transaction', path:'/staff/create-invoice', color:'#10B981', bg:'#ECFDF5',
    icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg> },
  { label:'Search Customer', desc:'Find customer records', path:'/staff/search', color:'#F59E0B', bg:'#FFFBEB',
    icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> },
]

const recentCustomers = [
  { name:'Ram Sharma', phone:'9841234567', vehicle:'Toyota Corolla', date:'2026-04-28' },
  { name:'Sita Devi', phone:'9856789012', vehicle:'Suzuki Swift', date:'2026-04-27' },
  { name:'Hari Prasad', phone:'9867890123', vehicle:'Honda City', date:'2026-04-26' },
]

const todaySales = [
  { id:'INV-101', customer:'Ram Sharma', amount:'Rs 5,200', time:'10:30 AM' },
  { id:'INV-102', customer:'Gita Kumari', amount:'Rs 2,800', time:'11:45 AM' },
  { id:'INV-103', customer:'Krishna B.', amount:'Rs 8,100', time:'2:15 PM' },
]

export default function StaffDashboard() {
  return (
    <Layout title="Staff Dashboard" subtitle="Quick actions and today's overview.">
      {/* Quick Actions */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:16, marginBottom:24 }}>
        {quickActions.map(a => (
          <div key={a.label} className="card" style={{ cursor:'pointer', transition:'all 0.2s' }}
            onClick={() => window.location.href = a.path}
            onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 8px 25px rgba(0,0,0,0.1)' }}
            onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='' }}>
            <div style={{ width:52, height:52, borderRadius:14, background:a.bg, display:'flex', alignItems:'center', justifyContent:'center', marginBottom:14 }}>
              {a.icon}
            </div>
            <h4 style={{ margin:0, fontSize:15, color:'#111827' }}>{a.label}</h4>
            <p style={{ margin:'4px 0 0', fontSize:13, color:'#9CA3AF' }}>{a.desc}</p>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
        {/* Recent Customers */}
        <div className="card">
          <div className="card-header"><h4 style={{ margin:0 }}>Recent Customers</h4></div>
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {recentCustomers.map((c,i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'8px 0', borderBottom: i<recentCustomers.length-1?'1px solid #F3F4F6':'none' }}>
                <div style={{ width:38, height:38, borderRadius:10, background:'#EEF2FF', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontWeight:600, color:'#4F46E5' }}>
                  {c.name.charAt(0)}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:14, fontWeight:500 }}>{c.name}</div>
                  <div style={{ fontSize:12, color:'#9CA3AF' }}>{c.vehicle} · {c.phone}</div>
                </div>
                <span style={{ fontSize:11, color:'#9CA3AF' }}>{c.date}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Today's Sales */}
        <div className="card">
          <div className="card-header">
            <h4 style={{ margin:0 }}>Today's Sales</h4>
            <span className="badge badge-success">{todaySales.length} invoices</span>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {todaySales.map(s => (
              <div key={s.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 12px', background:'#F9FAFB', borderRadius:10 }}>
                <div>
                  <div style={{ fontSize:13, fontWeight:500, color:'#4F46E5' }}>{s.id}</div>
                  <div style={{ fontSize:12, color:'#6B7280' }}>{s.customer}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontSize:14, fontWeight:600 }}>{s.amount}</div>
                  <div style={{ fontSize:11, color:'#9CA3AF' }}>{s.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  )
}
