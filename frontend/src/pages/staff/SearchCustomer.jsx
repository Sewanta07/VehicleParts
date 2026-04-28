import Layout from '../../components/Layout'

const results = [
  { id:1, name:'Ram Sharma', phone:'9841234567', email:'ram@email.com', vehicle:'Toyota Corolla - BA 1 PA 2345', purchases:8 },
  { id:2, name:'Sita Devi', phone:'9856789012', email:'sita@email.com', vehicle:'Suzuki Swift - BA 2 CH 5678', purchases:3 },
  { id:3, name:'Hari Prasad', phone:'9867890123', email:'hari@email.com', vehicle:'Honda City - LU 1 JA 9012', purchases:12 },
]

export default function SearchCustomer() {
  return (
    <Layout title="Search Customer" subtitle="Find customer records and history.">
      {/* Search */}
      <div className="card" style={{ marginBottom:20 }}>
        <div style={{ display:'flex', gap:12 }}>
          <div style={{ flex:1, position:'relative' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" style={{ position:'absolute', left:14, top:12 }}>
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input placeholder="Search by name, phone, email, or vehicle number..." style={{ paddingLeft:42, fontSize:14 }} />
          </div>
          <button className="btn btn-primary">Search</button>
        </div>
      </div>

      {/* Results */}
      <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
        {results.map(c => (
          <div key={c.id} className="card" style={{ cursor:'pointer', display:'flex', alignItems:'center', gap:16 }}
            onMouseEnter={e => e.currentTarget.style.borderColor='#C7D2FE'}
            onMouseLeave={e => e.currentTarget.style.borderColor='#F3F4F6'}>
            <div style={{ width:48, height:48, borderRadius:12, background:'linear-gradient(135deg, #EEF2FF, #E0E7FF)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, fontWeight:600, color:'#4F46E5' }}>
              {c.name.charAt(0)}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:15, fontWeight:600, color:'#111827' }}>{c.name}</div>
              <div style={{ fontSize:13, color:'#6B7280', marginTop:2 }}>{c.email} · {c.phone}</div>
              <div style={{ fontSize:12, color:'#9CA3AF', marginTop:2 }}>🚗 {c.vehicle}</div>
            </div>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontSize:13, color:'#6B7280' }}>{c.purchases} purchases</div>
              <button className="btn btn-outline btn-sm" style={{ marginTop:6 }}>View History</button>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  )
}
