import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/auth/login', { email: email.trim(), password })
      const { token, role, fullName } = res.data
      login(token, role, fullName)
      if (role === 'Admin') navigate('/admin/dashboard')
      else if (role === 'Staff') navigate('/staff/dashboard')
      else navigate('/customer/dashboard')
    } catch (err) {
      setError(err?.response?.data?.message || 'Invalid email or password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Left Panel - Branding */}
      <div style={{
        flex: 1, background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 50%, #6D28D9 100%)',
        display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
        padding: '3rem', position: 'relative', overflow: 'hidden', color: '#fff'
      }}>
        {/* Floating shapes */}
        <div style={{ position:'absolute', top:60, left:40, width:120, height:120, borderRadius:'50%', background:'rgba(255,255,255,0.06)' }}/>
        <div style={{ position:'absolute', bottom:80, right:60, width:200, height:200, borderRadius:'50%', background:'rgba(255,255,255,0.04)' }}/>
        <div style={{ position:'absolute', top:'40%', right:30, width:80, height:80, borderRadius:16, background:'rgba(255,255,255,0.05)', transform:'rotate(45deg)' }}/>

        {/* Logo */}
        <div style={{
          width:64, height:64, borderRadius:16, background:'rgba(255,255,255,0.15)',
          backdropFilter:'blur(10px)', display:'flex', alignItems:'center', justifyContent:'center',
          marginBottom:28, border:'1px solid rgba(255,255,255,0.2)'
        }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2"/>
            <circle cx="6.5" cy="16.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>
          </svg>
        </div>

        <h1 style={{ fontSize:32, fontWeight:700, marginBottom:12, textAlign:'center', lineHeight:1.2 }}>
          Welcome Back!
        </h1>
        <p style={{ fontSize:16, opacity:0.8, textAlign:'center', maxWidth:360, lineHeight:1.6, color:'rgba(255,255,255,0.85)' }}>
          Manage your vehicle parts, inventory, and services efficiently with our smart management system.
        </p>

        {/* Feature pills */}
        <div style={{ display:'flex', gap:10, marginTop:32, flexWrap:'wrap', justifyContent:'center' }}>
          {['Inventory', 'Invoicing', 'Reports', 'Customers'].map(f => (
            <span key={f} style={{
              padding:'6px 16px', borderRadius:20, background:'rgba(255,255,255,0.12)',
              fontSize:13, border:'1px solid rgba(255,255,255,0.15)', color:'rgba(255,255,255,0.9)'
            }}>{f}</span>
          ))}
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center',
        alignItems: 'center', padding: '3rem', background: '#fff'
      }}>
        <div style={{ width: '100%', maxWidth: 400 }}>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6, color: '#111827' }}>
            Sign in
          </h2>
          <p style={{ fontSize: 14, color: '#9CA3AF', marginBottom: 32 }}>
            Enter your credentials to access your account
          </p>

          {error && (
            <div style={{
              background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 10,
              padding: '12px 16px', marginBottom: 20, fontSize: 13, color: '#DC2626',
              display: 'flex', alignItems: 'center', gap: 8
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: '#374151' }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2"
                  style={{ position: 'absolute', left: 14, top: 13 }}>
                  <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                </svg>
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)} required
                  placeholder="admin@admin.com"
                  style={{
                    width: '100%', padding: '11px 14px 11px 42px', border: '1.5px solid #E5E7EB',
                    borderRadius: 10, fontSize: 14, outline: 'none', transition: 'all 0.2s',
                    boxSizing: 'border-box'
                  }}
                  onFocus={e => { e.target.style.borderColor = '#4F46E5'; e.target.style.boxShadow = '0 0 0 3px rgba(79,70,229,0.1)' }}
                  onBlur={e => { e.target.style.borderColor = '#E5E7EB'; e.target.style.boxShadow = 'none' }}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: '#374151' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2"
                  style={{ position: 'absolute', left: 14, top: 13 }}>
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input
                  type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required
                  placeholder="••••••••"
                  style={{
                    width: '100%', padding: '11px 44px 11px 42px', border: '1.5px solid #E5E7EB',
                    borderRadius: 10, fontSize: 14, outline: 'none', transition: 'all 0.2s',
                    boxSizing: 'border-box'
                  }}
                  onFocus={e => { e.target.style.borderColor = '#4F46E5'; e.target.style.boxShadow = '0 0 0 3px rgba(79,70,229,0.1)' }}
                  onBlur={e => { e.target.style.borderColor = '#E5E7EB'; e.target.style.boxShadow = 'none' }}
                />
                <div onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: 14, top: 12, cursor: 'pointer', color: '#9CA3AF' }}>
                  {showPass ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </div>
              </div>
            </div>

            {/* Login Button */}
            <button type="submit" disabled={loading}
              style={{
                width: '100%', padding: '12px', borderRadius: 10, border: 'none',
                background: loading ? '#818CF8' : 'linear-gradient(135deg, #4F46E5, #6D28D9)',
                color: '#fff', fontSize: 15, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                transition: 'all 0.2s', boxShadow: '0 2px 8px rgba(79,70,229,0.3)'
              }}
              onMouseEnter={e => { if (!loading) e.target.style.boxShadow = '0 4px 16px rgba(79,70,229,0.4)' }}
              onMouseLeave={e => { e.target.style.boxShadow = '0 2px 8px rgba(79,70,229,0.3)' }}
            >
              {loading && <div style={{
                width: 18, height: 18, border: '2.5px solid rgba(255,255,255,0.3)',
                borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.6s linear infinite'
              }}/>}
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          {/* Divider */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0',
            color: '#D1D5DB', fontSize: 13
          }}>
            <div style={{ flex: 1, height: 1, background: '#E5E7EB' }}/>
            <span>or</span>
            <div style={{ flex: 1, height: 1, background: '#E5E7EB' }}/>
          </div>

          {/* Register link */}
          <p style={{ textAlign: 'center', fontSize: 14, color: '#6B7280' }}>
            New customer?{' '}
            <a href="/customer/register" style={{
              color: '#4F46E5', fontWeight: 500, textDecoration: 'none'
            }}>
              Create an account
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
