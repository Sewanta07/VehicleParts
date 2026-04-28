import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { getMyProfile, updateMyProfile } from '../../services/api'

export default function CustomerProfile() {
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', address: '', creditBalance: 0 })
  const [customerId, setCustomerId] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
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
      } catch {
        setMessage('Failed to load profile.')
      }
    }
    load()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!customerId) return
    try {
      await updateMyProfile({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        creditBalance: form.creditBalance
      })
      setMessage('Profile updated successfully.')
    } catch {
      setMessage('Failed to update profile.')
    }
  }

  return (
    <Layout title="My Profile" subtitle="Manage your personal information.">
      <div style={{ maxWidth:600, margin:'0 auto' }}>
        <div className="card">
          {message && <div style={{ marginBottom: 10, fontSize: 13 }}>{message}</div>}
          <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:24, paddingBottom:20, borderBottom:'1px solid #F3F4F6' }}>
            <div style={{ width:56, height:56, borderRadius:14, background:'linear-gradient(135deg, #10B981, #059669)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:600, color:'#fff' }}>S</div>
            <div>
              <h3 style={{ margin:0 }}>{form.fullName || 'Customer'}</h3>
              <span className="badge badge-customer" style={{ marginTop:4 }}>Customer</span>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <div className="input-group"><label>Full Name</label><input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
              <div className="input-group"><label>Email</label><input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" /></div>
              <div className="input-group"><label>Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="input-group"><label>Address</label><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
            </div>

            <div style={{ display:'flex', gap:12, marginTop:20 }}>
              <button type="submit" className="btn btn-primary">Save Changes</button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}
