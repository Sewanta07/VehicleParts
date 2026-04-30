import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { getMyProfile, updateMyProfile } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

export default function CustomerProfile() {
  const { user } = useAuth()
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', address: '', creditBalance: 0 })
  const [customerId, setCustomerId] = useState(null)
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const res = await getMyProfile()
        const profile = res.data
        setCustomerId(profile.id)
        setForm({
          fullName: profile.fullName || '',
          email: profile.email || '',
          phone: profile.phone || '',
          address: profile.address || '',
          creditBalance: profile.creditBalance || 0
        })
      } catch (err) {
        setError('Failed to load data. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!customerId) return
    try {
      setLoading(true)
      await updateMyProfile({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        creditBalance: form.creditBalance
      })
      alert('Profile updated successfully.')
    } catch (err) {
      setError('Failed to save data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout title="My Profile" subtitle="Manage your personal information.">
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <div style={{ maxWidth:600, margin:'0 auto' }}>
        <div className="card">
          <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:24, paddingBottom:20, borderBottom:'1px solid #F3F4F6' }}>
            <div style={{ width:56, height:56, borderRadius:14, background:'linear-gradient(135deg, #10B981, #059669)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:600, color:'#fff' }}>S</div>
            <div>
              <h3 style={{ margin:0 }}>{form.fullName || user?.fullName || 'Customer'}</h3>
              <span className="badge badge-customer" style={{ marginTop:4 }}>Customer</span>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <div className="input-group"><label>Full Name</label><input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} disabled={loading} /></div>
              <div className="input-group"><label>Email</label><input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" disabled={loading} /></div>
              <div className="input-group"><label>Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} disabled={loading} /></div>
              <div className="input-group"><label>Address</label><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} disabled={loading} /></div>
            </div>

            <div style={{ display:'flex', gap:12, marginTop:20 }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>Save Changes</button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}
