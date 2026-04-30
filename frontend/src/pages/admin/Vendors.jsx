import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { createVendor, deleteVendor, getVendors, updateVendor } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

export default function Vendors() {
  const { user } = useAuth()
  const [vendors, setVendors] = useState([])
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', contactPerson: '', phone: '', email: '', address: '' })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    try {
        setLoading(true)
        const res = await getVendors()
        setVendors(res.data)
    } catch (err) {
        setError('Failed to load data. Please try again.')
    } finally {
        setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = vendors.filter((v) => v.name.toLowerCase().includes(search.toLowerCase()))

  const saveVendor = async (e) => {
    e.preventDefault()
    try {
        setLoading(true)
        if (editing) await updateVendor(editing, form)
        else await createVendor(form)
        setForm({ name: '', contactPerson: '', phone: '', email: '', address: '' })
        setEditing(null)
        await load()
    } catch (err) {
        setError('Failed to save data. Please try again.')
        setLoading(false)
    }
  }

  const startEdit = (v) => {
    setEditing(v.id)
    setForm({
      name: v.name,
      contactPerson: v.contactPerson,
      phone: v.phone,
      email: v.email,
      address: v.address
    })
  }

  const handleDelete = async (id) => {
      try {
          setLoading(true)
          await deleteVendor(id)
          await load()
      } catch (err) {
          setError('Failed to delete data. Please try again.')
          setLoading(false)
      }
  }

  return (
    <Layout title="Vendor Management" subtitle="Manage your suppliers and purchase orders.">
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div className="search-bar">
          <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search vendors..." style={{ width:280, paddingLeft:36, padding:'9px 14px 9px 36px', border:'1.5px solid #E5E7EB', borderRadius:10, fontSize:13, background:'#F9FAFB' }} />
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <form onSubmit={saveVendor} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr auto', gap: 10, alignItems: 'end' }}>
          <div className="input-group" style={{ marginBottom: 0 }}><label>Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="input-group" style={{ marginBottom: 0 }}><label>Contact Person</label><input value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} required /></div>
          <div className="input-group" style={{ marginBottom: 0 }}><label>Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></div>
          <div className="input-group" style={{ marginBottom: 0 }}><label>Email</label><input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div className="input-group" style={{ marginBottom: 0 }}><label>Address</label><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <button className="btn btn-primary" type="submit" disabled={loading}>{editing ? 'Update' : 'Add'}</button>
        </form>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(340px, 1fr))', gap:20 }}>
        {filtered.length === 0 && !loading && <p>No data found.</p>}
        {filtered.map(v => (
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
            <div style={{ display:'grid', gridTemplateColumns:'1fr', gap:12 }}>
              <div style={{ background:'#F9FAFB', borderRadius:8, padding:'10px 12px' }}>
                <div style={{ fontSize:11, color:'#9CA3AF', marginBottom:2 }}>Contact Person</div>
                <div style={{ fontSize:16, fontWeight:600, color:'#111827' }}>{v.contactPerson}</div>
              </div>
            </div>
            <div style={{ marginTop:12, fontSize:12, color:'#6B7280' }}>📞 {v.phone}</div>
            <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => startEdit(v)} disabled={loading}>Edit</button>
              <button className="btn btn-sm" style={{ background:'#FEF2F2', color:'#DC2626', border:'1px solid #FECACA' }} onClick={() => handleDelete(v.id)} disabled={loading}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  )
}
