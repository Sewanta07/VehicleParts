import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/Layout'
import { searchCustomersByMode } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

export default function SearchCustomer() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const onSearch = async () => {
    const trimmed = query.trim()
    if (!trimmed) return
    setLoading(true)
    setMessage('')
    setError('')
    try {
      const maybeId = Number(trimmed)
      const params = Number.isNaN(maybeId)
        ? { query: trimmed }
        : { query: trimmed, customerId: maybeId }
      const res = await searchCustomersByMode(params)
      setResults(res.data)
      if (!res.data.length) {
        setMessage('No customers matched your search.')
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not load customers.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout title="Search Customer" subtitle="Find customer records and history.">
      {/* Search */}
      <div className="card" style={{ marginBottom:20 }}>
        <div style={{ display:'flex', gap:12 }}>
          <div style={{ flex:1, position:'relative' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" style={{ position:'absolute', left:14, top:12 }}>
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, phone, email, or vehicle number..." style={{ paddingLeft:42, fontSize:14 }} />
          </div>
          <button className="btn btn-primary" onClick={onSearch} disabled={loading}>{loading ? 'Searching...' : 'Search'}</button>
        </div>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading && <p>Loading...</p>}

      {/* Results */}
      <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
        {!!message && <div className="card">{message}</div>}
        {!loading && !message && results.length === 0 && <div className="card">Search to see customer results.</div>}
        {results.map(c => (
          <div key={c.id} className="card" style={{ cursor:'pointer', display:'flex', alignItems:'center', gap:16 }}
            onMouseEnter={e => e.currentTarget.style.borderColor='#C7D2FE'}
            onMouseLeave={e => e.currentTarget.style.borderColor='#F3F4F6'}>
            <div style={{ width:48, height:48, borderRadius:12, background:'linear-gradient(135deg, #EEF2FF, #E0E7FF)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, fontWeight:600, color:'#4F46E5' }}>
              {(c.fullName || '?').charAt(0).toUpperCase()}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:15, fontWeight:600, color:'#111827' }}>{c.fullName}</div>
              <div style={{ fontSize:13, color:'#6B7280', marginTop:2 }}>{c.email} · {c.phone}</div>
              <div style={{ fontSize:12, color:'#9CA3AF', marginTop:2 }}>🚗 {(c.vehicles || []).map(v => `${v.make} ${v.model} - ${v.vehicleNumber}`).join(', ') || 'No vehicle'}</div>
            </div>
            <div style={{ textAlign:'right' }}>
              <button className="btn btn-outline btn-sm" style={{ marginTop:6 }} onClick={() => navigate(`/staff/customer/${c.id}/history`)}>View History</button>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  )
}
