import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { activateStaffUser, createStaffUser, deactivateStaffUser, getStaffUsers } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

export default function StaffManagement() {
  const { user } = useAuth()
  const [staff, setStaff] = useState([])
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ fullName: '', email: '', password: 'Staff@123' })
  const [showCreate, setShowCreate] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    try {
        setLoading(true)
        const res = await getStaffUsers()
        setStaff(res.data)
    } catch (err) {
        setError('Failed to load data.')
    } finally {
        setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = staff.filter((s) =>
    s.fullName.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  )

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
        setLoading(true)
        await createStaffUser(form)
        setForm({ fullName: '', email: '', password: 'Staff@123' })
        setShowCreate(false)
        await load()
    } catch (err) {
        setError('Failed to create staff.')
        setLoading(false)
    }
  }

  const handleStatusToggle = async (id, isActive) => {
    try {
        setLoading(true)
        if (isActive) await deactivateStaffUser(id)
        else await activateStaffUser(id)
        await load()
    } catch (err) {
        setError(`Failed to ${isActive ? 'deactivate' : 'activate'} staff.`)
        setLoading(false)
    }
  }

  return (
    <Layout title="Staff Management" subtitle="Manage your team members and their roles.">
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div className="search-bar">
          <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search staff..." style={{ width:280, paddingLeft:36, padding:'9px 14px 9px 36px', border:'1.5px solid #E5E7EB', borderRadius:10, fontSize:13, background:'#F9FAFB' }} />
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(!showCreate)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Staff
        </button>
      </div>

      {showCreate && (
        <div className="card" style={{ marginBottom: 16 }}>
          <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 10, alignItems: 'end' }}>
            <div className="input-group" style={{ marginBottom: 0 }}><label>Name</label><input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required /></div>
            <div className="input-group" style={{ marginBottom: 0 }}><label>Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
            <div className="input-group" style={{ marginBottom: 0 }}><label>Password</label><input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></div>
            <button className="btn btn-primary" type="submit" disabled={loading}>Create</button>
          </form>
        </div>
      )}

      <div className="card" style={{ padding:0 }}>
        <div className="table-container" style={{ border:'none' }}>
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {!loading && filtered.length === 0 && <tr><td colSpan={6}><p>No data found.</p></td></tr>}
              {filtered.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight:500 }}>{s.fullName}</td>
                  <td style={{ color:'#6B7280' }}>{s.email}</td>
                  <td><span className="badge badge-staff">Staff</span></td>
                  <td><span className={`badge ${s.isActive ? 'badge-success':'badge-error'}`}>{s.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td style={{ color:'#9CA3AF', fontSize:13 }}>{new Date(s.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display:'flex', gap:6 }}>
                      <button
                        className="btn btn-sm"
                        style={{
                          background: s.isActive ? '#FEF2F2' : '#ECFDF5',
                          color: s.isActive ? '#DC2626' : '#059669',
                          border: s.isActive ? '1px solid #FECACA' : '1px solid #A7F3D0'
                        }}
                        onClick={() => handleStatusToggle(s.id, s.isActive)}
                        disabled={loading}
                      >
                        {s.isActive ? 'Deactivate' : 'Activate'}
                      </button>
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
