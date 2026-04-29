import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Layout from '../../components/Layout'
import { getInvoices } from '../../services/api'

const SalesInvoices = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadInvoices = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await getInvoices()
        setInvoices(res.data)
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load invoices.')
      } finally {
        setLoading(false)
      }
    }
    loadInvoices()
  }, [])

  return (
    <Layout role={user?.role}>
      <div style={{ padding: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1e293b', marginBottom: '1.5rem' }}>🧾 Sales Invoices</h1>
        {loading ? (
          <p style={{ textAlign: 'center', color: '#94a3b8', padding: '3rem' }}>Loading...</p>
        ) : error ? (
          <p style={{ textAlign: 'center', color: '#dc2626', padding: '3rem', background: '#fef2f2', borderRadius: '0.75rem' }}>{error}</p>
        ) : invoices.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#94a3b8', padding: '3rem', background: '#f8fafc', borderRadius: '0.75rem' }}>No invoices found.</p>
        ) : (
          <div style={{ overflowX: 'auto', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  <th style={th}>#</th>
                  <th style={th}>Customer</th>
                  <th style={th}>Date</th>
                  <th style={{...th, textAlign: 'right'}}>Total</th>
                  <th style={{...th, textAlign: 'right'}}>Discount</th>
                  <th style={{...th, textAlign: 'right'}}>Final</th>
                  <th style={th}>Status</th>
                  <th style={th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map(inv => (
                  <tr key={inv.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={td}>{inv.id}</td>
                    <td style={td}><strong>{inv.customerName || inv.customer?.fullName || 'N/A'}</strong></td>
                    <td style={td}>{new Date(inv.date || inv.createdAt).toLocaleDateString()}</td>
                    <td style={{...td, textAlign: 'right'}}>Rs. {inv.totalAmount?.toLocaleString()}</td>
                    <td style={{...td, textAlign: 'right', color: inv.discountApplied ? '#059669' : '#94a3b8'}}>
                      {inv.discountApplied ? `-Rs. ${inv.discountAmount?.toLocaleString()}` : '-'}
                    </td>
                    <td style={{...td, textAlign: 'right', fontWeight: 600}}>Rs. {inv.finalAmount?.toLocaleString()}</td>
                    <td style={td}>
                      <span style={{ padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600,
                        background: inv.isPaid ? '#dcfce7' : '#fef2f2', color: inv.isPaid ? '#16a34a' : '#dc2626' }}>
                        {inv.isPaid ? 'Paid' : 'Unpaid'}
                      </span>
                    </td>
                    <td style={td}>
                      <button onClick={() => navigate(`/staff/invoice/${inv.id}`)}
                        style={{ padding: '0.375rem 0.75rem', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  )
}

const th = { padding: '0.75rem 1rem', textAlign: 'left', fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0' }
const td = { padding: '0.75rem 1rem', color: '#334155' }

export default SalesInvoices
