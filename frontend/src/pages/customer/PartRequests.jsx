import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import Layout from '../../components/Layout'
import { createPartRequest, getMyPartRequests } from '../../services/api'

const PartRequests = () => {
  const { user } = useAuth()
  const [requests, setRequests] = useState([])
  const [form, setForm] = useState({ partName: '', description: '' })
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  const loadRequests = async () => {
    setLoading(true)
    try {
      const res = await getMyPartRequests()
      setRequests(res.data)
    } catch (e) {
      setMsg('Error: ' + (e.response?.data?.message || e.message))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  const submit = async (e) => {
    e.preventDefault(); setMsg('')
    try {
      await createPartRequest({
        partName: form.partName.trim(),
        description: form.description.trim()
      })
      setMsg('Part request submitted!')
      setForm({ partName: '', description: '' })
      await loadRequests()
    } catch (e) { setMsg('Error: ' + (e.response?.data?.message || e.message)) }
  }

  const inputStyle = { width: '100%', padding: '0.625rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', fontSize: '0.875rem', boxSizing: 'border-box' }

  return (
    <Layout role={user?.role}>
      <div style={{ padding: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1e293b', marginBottom: '1.5rem' }}>📋 Part Requests</h1>

        <form onSubmit={submit} style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '0.75rem', marginBottom: '2rem', border: '1px solid #e2e8f0' }}>
          <h3 style={{ margin: '0 0 1rem', color: '#475569' }}>Request an Unavailable Part</h3>
          <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr 2fr' }}>
            <input placeholder="Part Name" value={form.partName} onChange={e => setForm({...form, partName: e.target.value})} required style={inputStyle} />
            <input placeholder="Description / details" value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={inputStyle} />
          </div>
          <button type="submit" style={{ marginTop: '1rem', padding: '0.625rem 1.5rem', background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', color: '#fff', border: 'none', borderRadius: '0.5rem', fontWeight: 600, cursor: 'pointer' }}>Submit Request</button>
          {msg && <p style={{ marginTop: '0.5rem', color: msg.includes('Error') ? '#dc2626' : '#16a34a', fontWeight: 500 }}>{msg}</p>}
        </form>

        <h3 style={{ color: '#475569', marginBottom: '1rem' }}>Your Requests</h3>
        {loading ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '2rem' }}>Loading...</p>
        ) : requests.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '2rem' }}>No part requests yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {requests.map(r => (
              <div key={r.id} style={{ padding: '1rem', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ color: '#1e293b' }}>{r.partName}</strong>
                  <span style={{ padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600,
                    background: r.status === 'Pending' ? '#fffbeb' : '#dcfce7',
                    color: r.status === 'Pending' ? '#d97706' : '#16a34a' }}>{r.status}</span>
                </div>
                {r.description && <p style={{ margin: '0.5rem 0 0', color: '#64748b', fontSize: '0.875rem' }}>{r.description}</p>}
                <p style={{ margin: '0.25rem 0 0', color: '#94a3b8', fontSize: '0.75rem' }}>{new Date(r.requestedAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}

export default PartRequests
