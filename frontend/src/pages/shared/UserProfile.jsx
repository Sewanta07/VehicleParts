import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { getMyUserProfile, updateMyUserProfile } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

export default function UserProfile() {
  const { user, updateName } = useAuth()
  const [form, setForm] = useState({ fullName: '', email: '', role: '' })
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await getMyUserProfile()
        setForm({
          fullName: res.data.fullName || '',
          email: res.data.email || '',
          role: res.data.role || user?.role || ''
        })
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load profile.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user?.role])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      await updateMyUserProfile({
        fullName: form.fullName.trim(),
        email: form.email.trim()
      })
      updateName(form.fullName.trim())
      setSuccess('Profile updated successfully.')
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Layout title="My Profile" subtitle="Manage your account details.">
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: '#DC2626' }}>{error}</p>}
      {success && <p style={{ color: '#059669' }}>{success}</p>}
      <div style={{ maxWidth: 620 }}>
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="input-group">
                <label>Full Name</label>
                <input
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  disabled={saving}
                  required
                />
              </div>
              <div className="input-group">
                <label>Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  disabled={saving}
                  required
                />
              </div>
            </div>
            <div className="input-group" style={{ marginTop: 4 }}>
              <label>Role</label>
              <input value={form.role || user?.role || ''} disabled />
            </div>
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  )
}
