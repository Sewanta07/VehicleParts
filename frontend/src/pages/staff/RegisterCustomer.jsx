import { useState } from 'react'
import Layout from '../../components/Layout'
import api from '../../services/api'

export default function RegisterCustomer() {
  const [form, setForm] = useState({ fullName:'', email:'', phone:'', address:'' })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(''); setSuccess('')
    try {
      await api.post('/customer', form)
      setSuccess('Customer registered successfully!')
      setForm({ fullName:'', email:'', phone:'', address:'' })
    } catch { setError('Failed to register customer.') }
    finally { setLoading(false) }
  }

  return (
    <Layout title="Register Customer" subtitle="Add a new customer to the system.">
      <div style={{ maxWidth:560, margin:'0 auto' }}>
        <div className="card">
          {success && <div style={{ background:'#ECFDF5', border:'1px solid #A7F3D0', borderRadius:10, padding:'12px 16px', marginBottom:20, fontSize:13, color:'#065F46' }}>✓ {success}</div>}
          {error && <div style={{ background:'#FEF2F2', border:'1px solid #FECACA', borderRadius:10, padding:'12px 16px', marginBottom:20, fontSize:13, color:'#DC2626' }}>✕ {error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Full Name</label>
              <input name="fullName" value={form.fullName} onChange={handleChange} placeholder="Enter full name" required />
            </div>
            <div className="input-group">
              <label>Email Address</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="customer@email.com" required />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <div className="input-group">
                <label>Phone Number</label>
                <input name="phone" value={form.phone} onChange={handleChange} placeholder="98XXXXXXXX" required />
              </div>
              <div className="input-group">
                <label>Address</label>
                <input name="address" value={form.address} onChange={handleChange} placeholder="City, District" required />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width:'100%', marginTop:8 }}>
              {loading ? 'Registering...' : 'Register Customer'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  )
}
