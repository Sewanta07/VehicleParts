import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import Layout from '../../components/Layout'
import { createReview, getReviews } from '../../services/api'

const Reviews = () => {
  const { user } = useAuth()
  const [reviews, setReviews] = useState([])
  const [form, setForm] = useState({ rating: 5, comment: '' })
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  const loadReviews = async () => {
    setLoading(true)
    try {
      const res = await getReviews()
      setReviews(res.data)
    } catch (e) {
      setMsg('Error: ' + (e.response?.data?.message || e.message))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReviews()
  }, [])

  const submit = async (e) => {
    e.preventDefault(); setMsg('')
    try {
      await createReview({
        rating: form.rating,
        comment: form.comment.trim()
      })
      setMsg('Review submitted!')
      setForm({ rating: 5, comment: '' })
      await loadReviews()
    } catch (e) { setMsg('Error: ' + (e.response?.data?.message || e.message)) }
  }

  const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n)

  return (
    <Layout role={user?.role}>
      <div style={{ padding: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1e293b', marginBottom: '1.5rem' }}>⭐ Reviews</h1>

        <form onSubmit={submit} style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '0.75rem', marginBottom: '2rem', border: '1px solid #e2e8f0' }}>
          <h3 style={{ margin: '0 0 1rem', color: '#475569' }}>Submit a Review</h3>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#334155', fontSize: '0.875rem' }}>Rating</label>
            <div style={{ display: 'flex', gap: '0.25rem' }}>
              {[1,2,3,4,5].map(n => (
                <button key={n} type="button" onClick={() => setForm({...form, rating: n})}
                  style={{ fontSize: '1.5rem', background: 'none', border: 'none', cursor: 'pointer', color: n <= form.rating ? '#f59e0b' : '#d1d5db' }}>★</button>
              ))}
            </div>
          </div>
          <textarea placeholder="Write your review..." value={form.comment} onChange={e => setForm({...form, comment: e.target.value})} required rows={3}
            style={{ width: '100%', padding: '0.625rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', fontSize: '0.875rem', boxSizing: 'border-box', resize: 'vertical' }} />
          <button type="submit" style={{ marginTop: '1rem', padding: '0.625rem 1.5rem', background: 'linear-gradient(135deg,#f59e0b,#d97706)', color: '#fff', border: 'none', borderRadius: '0.5rem', fontWeight: 600, cursor: 'pointer' }}>Submit Review</button>
          {msg && <p style={{ marginTop: '0.5rem', color: msg.includes('Error') ? '#dc2626' : '#16a34a', fontWeight: 500 }}>{msg}</p>}
        </form>

        <h3 style={{ color: '#475569', marginBottom: '1rem' }}>All Reviews</h3>
        {loading ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '2rem' }}>Loading...</p>
        ) : reviews.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '2rem' }}>No reviews yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {reviews.map(r => (
              <div key={r.id} style={{ padding: '1rem 1.25rem', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <strong style={{ color: '#1e293b' }}>{r.customerName}</strong>
                  <span style={{ color: '#f59e0b', fontSize: '1.125rem', letterSpacing: '2px' }}>{stars(r.rating)}</span>
                </div>
                <p style={{ margin: 0, color: '#475569' }}>{r.comment}</p>
                <p style={{ margin: '0.5rem 0 0', color: '#94a3b8', fontSize: '0.75rem' }}>{new Date(r.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}

export default Reviews
