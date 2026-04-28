import Layout from '../../components/Layout'

export default function CustomerProfile() {
  return (
    <Layout title="My Profile" subtitle="Manage your personal information.">
      <div style={{ maxWidth:600, margin:'0 auto' }}>
        <div className="card">
          <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:24, paddingBottom:20, borderBottom:'1px solid #F3F4F6' }}>
            <div style={{ width:56, height:56, borderRadius:14, background:'linear-gradient(135deg, #10B981, #059669)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:600, color:'#fff' }}>S</div>
            <div>
              <h3 style={{ margin:0 }}>Sewanta Luitel</h3>
              <span className="badge badge-customer" style={{ marginTop:4 }}>Customer</span>
            </div>
          </div>

          <form>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <div className="input-group"><label>Full Name</label><input defaultValue="Sewanta Luitel" /></div>
              <div className="input-group"><label>Email</label><input defaultValue="sewanta07@gmail.com" type="email" /></div>
              <div className="input-group"><label>Phone</label><input defaultValue="9890909090" /></div>
              <div className="input-group"><label>Address</label><input defaultValue="Itahari" /></div>
            </div>

            <h4 style={{ margin:'20px 0 12px', fontSize:14 }}>Vehicle Information</h4>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <div className="input-group"><label>Vehicle Name</label><input defaultValue="Toyota Corolla" /></div>
              <div className="input-group"><label>Vehicle Number</label><input defaultValue="BA 1 PA 2345" /></div>
              <div className="input-group"><label>Model</label><input defaultValue="Corolla" /></div>
              <div className="input-group"><label>Year</label><input defaultValue="2020" /></div>
            </div>

            <div style={{ display:'flex', gap:12, marginTop:20 }}>
              <button type="submit" className="btn btn-primary">Save Changes</button>
              <button type="button" className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}
