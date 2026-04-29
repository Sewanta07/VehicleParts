import { useState } from 'react'
import Layout from '../../components/Layout'
import { registerCustomerWithVehicle } from '../../services/api'

export default function RegisterCustomer() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    vehicleMake: '',
    vehicleModel: '',
    vehicleYear: '',
    vehicleNumber: ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(''); setSuccess('')
    try {
      await registerCustomerWithVehicle({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim(),
        address: form.address.trim(),
        vehicle: {
          make: form.vehicleMake.trim(),
          model: form.vehicleModel.trim(),
          year: Number(form.vehicleYear),
          vehicleNumber: form.vehicleNumber.trim()
        }
      })
      setSuccess(`Customer registered successfully. Login email: ${form.email.trim()}`)
      setForm({
        fullName: '',
        email: '',
        password: '',
        phone: '',
        address: '',
        vehicleMake: '',
        vehicleModel: '',
        vehicleYear: '',
        vehicleNumber: ''
      })
    } catch (err) { setError(err?.response?.data?.message || 'Failed to register customer.') }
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
            <div className="input-group">
              <label>Customer Password</label>
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter login password for customer"
                minLength={6}
                required
              />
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

            <h4 style={{ margin: '12px 0 8px', fontSize: 14 }}>Vehicle Details</h4>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <div className="input-group">
                <label>Make</label>
                <input name="vehicleMake" value={form.vehicleMake} onChange={handleChange} placeholder="Toyota" required />
              </div>
              <div className="input-group">
                <label>Model</label>
                <input name="vehicleModel" value={form.vehicleModel} onChange={handleChange} placeholder="Corolla" required />
              </div>
              <div className="input-group">
                <label>Year</label>
                <input name="vehicleYear" type="number" value={form.vehicleYear} onChange={handleChange} placeholder="2020" required />
              </div>
              <div className="input-group">
                <label>Vehicle Number</label>
                <input name="vehicleNumber" value={form.vehicleNumber} onChange={handleChange} placeholder="BA 1 PA 2345" required />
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
