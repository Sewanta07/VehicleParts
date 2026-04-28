import Layout from '../../components/Layout'

const sampleVendors = [
  { id:1, name:'AutoParts Nepal', contact:'9841234567', email:'auto@parts.np', parts:24, balance:'Rs 45,000' },
  { id:2, name:'Filter World', contact:'9856789012', email:'filter@world.np', parts:12, balance:'Rs 18,500' },
  { id:3, name:'Engine Supplies', contact:'9867890123', email:'engine@supply.np', parts:18, balance:'Rs 32,000' },
]

export default function Vendors() {
  return (
    <Layout title="Vendor Management" subtitle="Manage your suppliers and purchase orders.">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div className="search-bar">
          <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input placeholder="Search vendors..." style={{ width:280, paddingLeft:36, padding:'9px 14px 9px 36px', border:'1.5px solid #E5E7EB', borderRadius:10, fontSize:13, background:'#F9FAFB' }} />
        </div>
        <button className="btn btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Vendor
        </button>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(340px, 1fr))', gap:20 }}>
        {sampleVendors.map(v => (
          <div key={v.id} className="card" style={{ cursor:'pointer' }}>
            <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:16 }}>
              <div style={{
                width:44, height:44, borderRadius:12, background:'#EEF2FF',
                display:'flex', alignItems:'center', justifyContent:'center'
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <div>
                <div style={{ fontSize:15, fontWeight:600, color:'#111827' }}>{v.name}</div>
                <div style={{ fontSize:12, color:'#9CA3AF' }}>{v.email}</div>
              </div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              <div style={{ background:'#F9FAFB', borderRadius:8, padding:'10px 12px' }}>
                <div style={{ fontSize:11, color:'#9CA3AF', marginBottom:2 }}>Parts Supplied</div>
                <div style={{ fontSize:16, fontWeight:600, color:'#111827' }}>{v.parts}</div>
              </div>
              <div style={{ background:'#F9FAFB', borderRadius:8, padding:'10px 12px' }}>
                <div style={{ fontSize:11, color:'#9CA3AF', marginBottom:2 }}>Outstanding</div>
                <div style={{ fontSize:16, fontWeight:600, color:'#111827' }}>{v.balance}</div>
              </div>
            </div>
            <div style={{ marginTop:12, fontSize:12, color:'#6B7280' }}>📞 {v.contact}</div>
          </div>
        ))}
      </div>
    </Layout>
  )
}
