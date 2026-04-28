import Layout from '../../components/Layout'

const sampleStaff = [
  { id: 1, name: 'Bijay Kumar', email: 'bijay@staff.com', role: 'Staff', status: 'Active', joined: '2025-08-15' },
  { id: 2, name: 'Anita Thapa', email: 'anita@staff.com', role: 'Staff', status: 'Active', joined: '2025-09-20' },
  { id: 3, name: 'Rajesh Yadav', email: 'rajesh@staff.com', role: 'Staff', status: 'Inactive', joined: '2025-06-10' },
]

export default function StaffManagement() {
  return (
    <Layout title="Staff Management" subtitle="Manage your team members and their roles.">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div className="search-bar">
          <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input placeholder="Search staff..." style={{ width:280, paddingLeft:36, padding:'9px 14px 9px 36px', border:'1.5px solid #E5E7EB', borderRadius:10, fontSize:13, background:'#F9FAFB' }} />
        </div>
        <button className="btn btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Staff
        </button>
      </div>

      <div className="card" style={{ padding:0 }}>
        <div className="table-container" style={{ border:'none' }}>
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {sampleStaff.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight:500 }}>{s.name}</td>
                  <td style={{ color:'#6B7280' }}>{s.email}</td>
                  <td><span className="badge badge-staff">{s.role}</span></td>
                  <td><span className={`badge ${s.status==='Active'?'badge-success':'badge-error'}`}>{s.status}</span></td>
                  <td style={{ color:'#9CA3AF', fontSize:13 }}>{s.joined}</td>
                  <td>
                    <div style={{ display:'flex', gap:6 }}>
                      <button className="btn btn-secondary btn-sm">Edit</button>
                      <button className="btn btn-sm" style={{ background:'#FEF2F2', color:'#DC2626', border:'1px solid #FECACA' }}>Deactivate</button>
                    </div>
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
