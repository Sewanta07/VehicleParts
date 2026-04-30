import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import Layout from '../../components/Layout'
import { getCustomerHistory, sendInvoiceEmail } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

export default function CustomerHistory() {
  const { user } = useAuth()
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [emailStatus, setEmailStatus] = useState({ id: null, loading: false, message: '', error: '' })

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await getCustomerHistory(id)
        setData(res.data)
      } catch (err) {
        setError('Failed to load customer history.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const handleSendEmail = async (invoiceId) => {
    setEmailStatus({ id: invoiceId, loading: true, message: '', error: '' })
    try {
      const res = await sendInvoiceEmail(invoiceId)
      setEmailStatus({ id: invoiceId, loading: false, message: res?.data?.message || 'Email sent successfully', error: '' })
      setTimeout(() => setEmailStatus({ id: null, loading: false, message: '', error: '' }), 4000)
    } catch (err) {
      setEmailStatus({ id: invoiceId, loading: false, message: '', error: err.response?.data?.message || 'Failed to send email' })
    }
  }

  if (loading) {
    return <Layout title="Customer History" subtitle="Loading..." />
  }

  if (error) {
    return <Layout title="Customer History" subtitle={error} />
  }

  if (!data?.customer) {
    return <Layout title="Customer History" subtitle="Customer not found." />
  }

  const { customer, vehicles = [], invoices = [] } = data
  const mainVehicle = vehicles[0]

  return (
    <Layout title="Customer History" subtitle="View purchase history and vehicle details.">
      {/* Customer Info */}
      <div className="card" style={{ marginBottom:20 }}>
        <div style={{ display:'flex', alignItems:'center', gap:16 }}>
          <div style={{ width:56, height:56, borderRadius:14, background:'linear-gradient(135deg, #4F46E5, #7C3AED)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:600, color:'#fff' }}>R</div>
          <div style={{ flex:1 }}>
            <h3 style={{ margin:0 }}>{customer.fullName}</h3>
            <p style={{ margin:'2px 0 0', fontSize:13 }}>{customer.email} · {customer.phone}</p>
          </div>
          <div style={{ textAlign:'right' }}>
            <div style={{ fontSize:12, color:'#9CA3AF' }}>Vehicle</div>
            <div style={{ fontSize:14, fontWeight:500 }}>{mainVehicle ? `${mainVehicle.make} ${mainVehicle.model} — ${mainVehicle.vehicleNumber}` : 'No vehicle'}</div>
          </div>
        </div>
      </div>

      {/* Invoice History */}
      <div className="card" style={{ padding:0 }}>
        <div style={{ padding:'16px 24px', borderBottom:'1px solid #F3F4F6', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <h4 style={{ margin:0 }}>Purchase History</h4>
          <span className="badge badge-admin">{invoices.length} invoices</span>
        </div>
        <div className="table-container" style={{ border:'none' }}>
          <table>
            <thead><tr><th>Invoice</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {invoices.length === 0 && <tr><td colSpan={5}><p>No data found.</p></td></tr>}
              {invoices.map(inv => (
                <tr key={inv.id}>
                  <td style={{ fontWeight:500, color:'#4F46E5' }}>INV-{inv.id}</td>
                  <td style={{ color:'#6B7280' }}>{new Date(inv.date).toLocaleDateString()}</td>
                  <td style={{ fontSize:13 }}>{(inv.items || []).map((item) => `${item.part?.name || item.partName || item.partId} x${item.quantity}`).join(', ')}</td>
                  <td style={{ fontWeight:500 }}>Rs {inv.finalAmount?.toFixed?.(2) || inv.finalAmount}</td>
                  <td><span className={`badge ${inv.isPaid ? 'badge-success' : 'badge-warning'}`}>{inv.isPaid ? 'Paid' : 'Pending'}</span></td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <button 
                        onClick={() => handleSendEmail(inv.id)} 
                        disabled={emailStatus.id === inv.id && emailStatus.loading}
                        style={{ background:'transparent', color:'#0C447C', border:'1px solid #0C447C', padding:'4px 8px', borderRadius:6, cursor:'pointer', fontSize:11 }}>
                        {emailStatus.id === inv.id && emailStatus.loading ? 'Sending...' : 'Send Email'}
                      </button>
                      {emailStatus.id === inv.id && emailStatus.message && <small style={{ color: 'green', fontSize: 10 }}>{emailStatus.message}</small>}
                      {emailStatus.id === inv.id && emailStatus.error && <small style={{ color: 'red', fontSize: 10 }}>{emailStatus.error}</small>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  )
}
