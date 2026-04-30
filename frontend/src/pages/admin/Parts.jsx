import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { createPart, deletePart, getParts, getVendors, updatePart } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

export default function Parts() {
  const { user } = useAuth()
  const [parts, setParts] = useState([])
  const [vendors, setVendors] = useState([])
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', category: '', price: '', stockQuantity: '', vendorId: '' })
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    try {
      setLoading(true)
      const [partsRes, vendorsRes] = await Promise.all([getParts(), getVendors()])
      setParts(partsRes.data)
      setVendors(vendorsRes.data)
    } catch (err) {
      setError('Failed to load data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = parts.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))

  const savePart = async (e) => {
    e.preventDefault()
    const payload = {
      name: form.name,
      description: form.description,
      category: form.category,
      price: Number(form.price),
      stockQuantity: Number(form.stockQuantity),
      vendorId: Number(form.vendorId)
    }
    try {
        setLoading(true)
        if (editing) await updatePart(editing, payload)
        else await createPart(payload)
        setForm({ name: '', description: '', category: '', price: '', stockQuantity: '', vendorId: '' })
        setEditing(null)
        await load()
    } catch (err) {
        setError('Failed to save data. Please try again.')
        setLoading(false)
    }
  }

  const startEdit = (p) => {
    setEditing(p.id)
    setForm({
      name: p.name,
      description: p.description || '',
      category: p.category,
      price: p.price,
      stockQuantity: p.stockQuantity,
      vendorId: p.vendorId
    })
  }

  const handleDelete = async (id) => {
    try {
        setLoading(true)
        await deletePart(id)
        await load()
    } catch (err) {
        setError('Failed to delete data. Please try again.')
        setLoading(false)
    }
  }

  return (
    <Layout title="Parts Management" subtitle="Manage your vehicle parts inventory.">
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div style={{ display:'flex', gap:10 }}>
          <div className="search-bar">
            <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search parts..." style={{ width:260, paddingLeft:36, padding:'9px 14px 9px 36px', border:'1.5px solid #E5E7EB', borderRadius:10, fontSize:13, background:'#F9FAFB' }} />
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <form onSubmit={savePart} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr auto', gap: 10, alignItems: 'end' }}>
          <div className="input-group" style={{ marginBottom: 0 }}><label>Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="input-group" style={{ marginBottom: 0 }}><label>Category</label><input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required /></div>
          <div className="input-group" style={{ marginBottom: 0 }}><label>Price</label><input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></div>
          <div className="input-group" style={{ marginBottom: 0 }}><label>Stock</label><input type="number" value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })} required /></div>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label>Vendor</label>
            <select value={form.vendorId} onChange={(e) => setForm({ ...form, vendorId: e.target.value })} required>
              <option value="">Select</option>
              {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}>{editing ? 'Update' : 'Add'}</button>
        </form>
      </div>

      <div className="card" style={{ padding:0 }}>
        <div className="table-container" style={{ border:'none' }}>
          <table>
            <thead><tr><th>Part Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Vendor</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td style={{ fontWeight:500 }}>{p.name}</td>
                  <td><span className="badge badge-admin">{p.category}</span></td>
                  <td style={{ fontWeight:500 }}>Rs {p.price}</td>
                  <td>
                    <span className={`badge ${p.stockQuantity<=5?'badge-error':p.stockQuantity<=15?'badge-warning':'badge-success'}`}>
                      {p.stockQuantity} units
                    </span>
                  </td>
                  <td style={{ color:'#6B7280' }}>{p.vendor?.name || '-'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => startEdit(p)} disabled={loading}>Edit</button>
                      <button className="btn btn-sm" style={{ background:'#FEF2F2', color:'#DC2626', border:'1px solid #FECACA' }} onClick={() => handleDelete(p.id)} disabled={loading}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && !loading && (
                  <tr><td colSpan={6}><p>No data found.</p></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  )
}
