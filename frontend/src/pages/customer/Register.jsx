import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

export default function Register() {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ fullName:'', email:'', password:'', confirmPassword:'', phone:'', address:'', vehicleName:'', vehicleNumber:'', model:'', year:'' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const nextStep = () => {
    if (step === 1) {
      if (!form.fullName || !form.email || !form.password) return setError('Please fill all fields')
      if (form.password !== form.confirmPassword) return setError('Passwords do not match')
      if (form.password.length < 6) return setError('Password must be at least 6 characters')
      setError(''); setStep(2)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await api.post('/auth/register', {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone,
        address: form.address
      })
      const { token, role, fullName } = res.data
      login(token, role, fullName)
      navigate('/customer/dashboard')
    } catch (err) {
      setError(err?.response?.data?.message || 'Registration failed. Email may already be in use.')
    }
    finally { setLoading(false) }
  }

  const strengthScore = (p) => {
    let s = 0
    if (p.length >= 6) s++; if (p.length >= 8) s++; if (/[A-Z]/.test(p)) s++; if (/[0-9]/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++
    return s
  }
  const str = strengthScore(form.password)
  const strColors = ['#EF4444','#F59E0B','#F59E0B','#10B981','#10B981']
  const strLabels = ['Weak','Fair','Fair','Strong','Very Strong']

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      {/* Left Branding */}
      <div style={{
        flex:1, background:'linear-gradient(135deg, #10B981 0%, #059669 50%, #047857 100%)',
        display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center',
        padding:'3rem', position:'relative', overflow:'hidden', color:'#fff'
      }}>
        <div style={{ position:'absolute', top:80, left:50, width:140, height:140, borderRadius:'50%', background:'rgba(255,255,255,0.06)' }}/>
        <div style={{ position:'absolute', bottom:100, right:80, width:180, height:180, borderRadius:'50%', background:'rgba(255,255,255,0.04)' }}/>

        <div style={{ width:64, height:64, borderRadius:16, background:'rgba(255,255,255,0.15)', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:28, border:'1px solid rgba(255,255,255,0.2)' }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
            <line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>
          </svg>
        </div>
        <h1 style={{ fontSize:30, fontWeight:700, marginBottom:12, textAlign:'center' }}>Join Us Today!</h1>
        <p style={{ fontSize:15, opacity:0.85, textAlign:'center', maxWidth:340, lineHeight:1.6 }}>
          Create your account to track services, view purchase history, and manage your vehicles.
        </p>
      </div>

      {/* Right Form */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center', padding:'2rem', background:'#fff' }}>
        <div style={{ width:'100%', maxWidth:420 }}>
          <h2 style={{ fontSize:22, fontWeight:700, marginBottom:4 }}>Customer Registration</h2>
          <p style={{ fontSize:13, color:'#9CA3AF', marginBottom:24 }}>Step {step} of 2 — {step === 1 ? 'Personal Information' : 'Vehicle Details'}</p>

          {/* Progress */}
          <div style={{ display:'flex', gap:8, marginBottom:24 }}>
            <div style={{ flex:1, height:4, borderRadius:4, background: step >= 1 ? '#10B981' : '#E5E7EB' }}/>
            <div style={{ flex:1, height:4, borderRadius:4, background: step >= 2 ? '#10B981' : '#E5E7EB' }}/>
          </div>

          {error && <div style={{ background:'#FEF2F2', border:'1px solid #FECACA', borderRadius:10, padding:'12px 16px', marginBottom:16, fontSize:13, color:'#DC2626' }}>{error}</div>}

          <form onSubmit={handleSubmit}>
            {step === 1 && (
              <>
                <div className="input-group"><label>Full Name</label><input name="fullName" value={form.fullName} onChange={handleChange} placeholder="Your full name" required /></div>
                <div className="input-group"><label>Email</label><input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@email.com" required /></div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                  <div className="input-group"><label>Phone</label><input name="phone" value={form.phone} onChange={handleChange} placeholder="98XXXXXXXX" /></div>
                  <div className="input-group"><label>Address</label><input name="address" value={form.address} onChange={handleChange} placeholder="City" /></div>
                </div>
                <div className="input-group"><label>Password</label><input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min 6 characters" required /></div>
                {form.password && (
                  <div style={{ marginBottom:12 }}>
                    <div style={{ display:'flex', gap:4, marginBottom:4 }}>
                      {[0,1,2,3,4].map(i => <div key={i} style={{ flex:1, height:3, borderRadius:2, background: i < str ? strColors[str-1] : '#E5E7EB' }}/>)}
                    </div>
                    <span style={{ fontSize:11, color: strColors[str-1] || '#9CA3AF' }}>{strLabels[str-1] || 'Too short'}</span>
                  </div>
                )}
                <div className="input-group"><label>Confirm Password</label><input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="Re-enter password" required /></div>
                <button type="button" onClick={nextStep} className="btn btn-primary btn-lg" style={{ width:'100%' }}>Continue →</button>
              </>
            )}

            {step === 2 && (
              <>
                <div className="input-group"><label>Vehicle Name</label><input name="vehicleName" value={form.vehicleName} onChange={handleChange} placeholder="e.g. Toyota Corolla" /></div>
                <div className="input-group"><label>Vehicle Number</label><input name="vehicleNumber" value={form.vehicleNumber} onChange={handleChange} placeholder="e.g. BA 1 PA 2345" /></div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                  <div className="input-group"><label>Model</label><input name="model" value={form.model} onChange={handleChange} placeholder="Model name" /></div>
                  <div className="input-group"><label>Year</label><input name="year" value={form.year} onChange={handleChange} placeholder="2020" /></div>
                </div>
                <div style={{ display:'flex', gap:12, marginTop:8 }}>
                  <button type="button" onClick={() => setStep(1)} className="btn btn-secondary btn-lg" style={{ flex:1 }}>← Back</button>
                  <button type="submit" disabled={loading} className="btn btn-primary btn-lg" style={{ flex:2, background:'linear-gradient(135deg, #10B981, #059669)' }}>
                    {loading ? 'Creating Account...' : 'Create Account'}
                  </button>
                </div>
              </>
            )}
          </form>

          <p style={{ marginTop:20, fontSize:13, textAlign:'center', color:'#6B7280' }}>
            Already have an account? <a href="/login" style={{ color:'#10B981', fontWeight:500 }}>Sign in</a>
          </p>
        </div>
      </div>
    </div>
  )
}
