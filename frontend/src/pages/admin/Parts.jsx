import Layout from '../../components/Layout'

const sampleParts = [
  { id:1, name:'Brake Pad Set', category:'Brakes', price:'Rs 2,500', stock:45, vendor:'AutoParts Nepal' },
  { id:2, name:'Oil Filter', category:'Filters', price:'Rs 450', stock:5, vendor:'Filter World' },
  { id:3, name:'Spark Plug (4pc)', category:'Engine', price:'Rs 1,200', stock:28, vendor:'Engine Supplies' },
  { id:4, name:'Air Filter', category:'Filters', price:'Rs 800', stock:2, vendor:'Filter World' },
  { id:5, name:'Timing Belt', category:'Engine', price:'Rs 3,200', stock:15, vendor:'AutoParts Nepal' },
]

export default function Parts() {
  return (
    <Layout title="Parts Management" subtitle="Manage your vehicle parts inventory.">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div style={{ display:'flex', gap:10 }}>
          <div className="search-bar">
            <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input placeholder="Search parts..." style={{ width:260, paddingLeft:36, padding:'9px 14px 9px 36px', border:'1.5px solid #E5E7EB', borderRadius:10, fontSize:13, background:'#F9FAFB' }} />
          </div>
          <select style={{ padding:'9px 14px', border:'1.5px solid #E5E7EB', borderRadius:10, fontSize:13, background:'#F9FAFB', color:'#6B7280' }}>
            <option>All Categories</option><option>Brakes</option><option>Filters</option><option>Engine</option>
          </select>
        </div>
        <button className="btn btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Part
        </button>
      </div>

      <div className="card" style={{ padding:0 }}>
        <div className="table-container" style={{ border:'none' }}>
          <table>
            <thead><tr><th>Part Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Vendor</th><th>Actions</th></tr></thead>
            <tbody>
              {sampleParts.map(p => (
                <tr key={p.id}>
                  <td style={{ fontWeight:500 }}>{p.name}</td>
                  <td><span className="badge badge-admin">{p.category}</span></td>
                  <td style={{ fontWeight:500 }}>{p.price}</td>
                  <td>
                    <span className={`badge ${p.stock<=5?'badge-error':p.stock<=15?'badge-warning':'badge-success'}`}>
                      {p.stock} units
                    </span>
                  </td>
                  <td style={{ color:'#6B7280' }}>{p.vendor}</td>
                  <td><button className="btn btn-secondary btn-sm">Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  )
}
