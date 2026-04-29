import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Layout from '../../components/Layout'
import { getInvoiceById, markInvoicePaid, sendInvoiceEmail } from '../../services/api'

const InvoiceDetail = () => {
  const { user } = useAuth()
  const { id } = useParams()
  const [invoice, setInvoice] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [markingPaid, setMarkingPaid] = useState(false)
  const [emailMsg, setEmailMsg] = useState('')

  useEffect(() => {
    getInvoiceById(id).then(r => setInvoice(r.data)).catch(console.error).finally(() => setLoading(false))
  }, [id])

  const sendEmail = async () => {
    setSending(true); setEmailMsg('')
    try {
      await sendInvoiceEmail(id)
      setEmailMsg('Invoice email sent successfully!')
      setInvoice(p => ({ ...p, emailSent: true }))
    } catch (e) { setEmailMsg('Failed: ' + (e.response?.data?.message || e.message)) }
    setSending(false)
  }

  const handleMarkPaid = async () => {
    setMarkingPaid(true)
    setEmailMsg('')
    try {
      await markInvoicePaid(id)
      setInvoice((p) => (p ? { ...p, isPaid: true } : p))
      setEmailMsg('Invoice marked as paid.')
    } catch (e) {
      setEmailMsg('Failed: ' + (e.response?.data?.message || e.message))
    } finally {
      setMarkingPaid(false)
    }
  }

  if (loading) return <Layout role={user?.role}><p style={{padding:'3rem',textAlign:'center'}}>Loading...</p></Layout>
  if (!invoice) return <Layout role={user?.role}><p style={{padding:'3rem',textAlign:'center',color:'red'}}>Invoice not found</p></Layout>

  const th = { padding:'0.75rem 1rem', textAlign:'left', fontWeight:600, color:'#475569', borderBottom:'2px solid #e2e8f0' }
  const td = { padding:'0.75rem 1rem', color:'#334155' }

  return (
    <Layout role={user?.role}>
      <div style={{ padding:'2rem', maxWidth:800 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
          <div>
            <h1 style={{ fontSize:'1.75rem', fontWeight:700, color:'#1e293b' }}>Invoice #{invoice.id}</h1>
            <p style={{ color:'#64748b' }}>{new Date(invoice.date || invoice.createdAt).toLocaleDateString()}</p>
          </div>
          <div style={{ display:'flex', gap:'0.5rem', alignItems:'center' }}>
            {invoice.emailSent && <span style={{ padding:'0.375rem 0.75rem', background:'#dcfce7', color:'#16a34a', borderRadius:'1rem', fontSize:'0.75rem', fontWeight:600 }}>Email Sent</span>}
            {!invoice.isPaid && (
              <button onClick={handleMarkPaid} disabled={markingPaid} style={{ padding:'0.625rem 1.25rem', border:'none', borderRadius:'0.5rem', background: markingPaid ? '#94a3b8' : '#059669', color:'#fff', fontWeight:600, cursor: markingPaid ? 'not-allowed' : 'pointer' }}>
                {markingPaid ? 'Updating...' : 'Mark as Paid'}
              </button>
            )}
            <button onClick={sendEmail} disabled={sending} style={{ padding:'0.625rem 1.25rem', border:'none', borderRadius:'0.5rem', background: sending ? '#94a3b8' : 'linear-gradient(135deg,#3b82f6,#1d4ed8)', color:'#fff', fontWeight:600, cursor: sending ? 'not-allowed' : 'pointer' }}>
              {sending ? 'Sending...' : 'Send Email'}
            </button>
          </div>
        </div>

        {emailMsg && <div style={{ padding:'0.75rem 1rem', marginBottom:'1rem', borderRadius:'0.5rem', background: emailMsg.includes('success') ? '#dcfce7' : '#fef2f2', color: emailMsg.includes('success') ? '#16a34a' : '#dc2626' }}>{emailMsg}</div>}

        <div style={{ background:'#f8fafc', padding:'1.25rem', borderRadius:'0.75rem', marginBottom:'1.5rem', border:'1px solid #e2e8f0' }}>
          <h3 style={{ margin:'0 0 0.5rem', color:'#475569', fontSize:'0.875rem', textTransform:'uppercase' }}>Customer</h3>
          <p style={{ margin:0, fontWeight:600, color:'#1e293b' }}>{invoice.customerName || invoice.customer?.fullName || 'N/A'}</p>
          <p style={{ margin:0, color:'#64748b', fontSize:'0.875rem' }}>{invoice.customerEmail || invoice.customer?.email}</p>
        </div>

        <div style={{ borderRadius:'0.75rem', border:'1px solid #e2e8f0', overflow:'hidden', marginBottom:'1.5rem' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.875rem' }}>
            <thead><tr style={{ background:'#f8fafc' }}>
              <th style={th}>Part</th><th style={{...th,textAlign:'center'}}>Qty</th><th style={{...th,textAlign:'right'}}>Price</th><th style={{...th,textAlign:'right'}}>Subtotal</th>
            </tr></thead>
            <tbody>
              {invoice.items?.map((item, i) => (
                <tr key={i} style={{ borderBottom:'1px solid #f1f5f9' }}>
                  <td style={td}>{item.partName || item.part?.name || `Part #${item.partId}`}</td>
                  <td style={{...td,textAlign:'center'}}>{item.quantity}</td>
                  <td style={{...td,textAlign:'right'}}>Rs. {item.unitPrice?.toLocaleString()}</td>
                  <td style={{...td,textAlign:'right',fontWeight:600}}>Rs. {item.subTotal?.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ background:'#f8fafc', padding:'1.25rem', borderRadius:'0.75rem', border:'1px solid #e2e8f0' }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.5rem' }}><span style={{color:'#64748b'}}>Subtotal</span><span style={{fontWeight:600}}>Rs. {invoice.totalAmount?.toLocaleString()}</span></div>
          {invoice.discountApplied && <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.5rem' }}><span style={{color:'#059669'}}>Discount (10%)</span><span style={{color:'#059669',fontWeight:600}}>-Rs. {invoice.discountAmount?.toLocaleString()}</span></div>}
          <hr style={{ border:'none', borderTop:'1px solid #e2e8f0', margin:'0.75rem 0' }}/>
          <div style={{ display:'flex', justifyContent:'space-between' }}><span style={{fontWeight:700,fontSize:'1.125rem'}}>Total</span><span style={{fontWeight:700,fontSize:'1.125rem'}}>Rs. {invoice.finalAmount?.toLocaleString()}</span></div>
          <div style={{ display:'flex', gap:'0.5rem', marginTop:'0.75rem' }}>
            <span style={{ padding:'0.25rem 0.75rem', borderRadius:'1rem', fontSize:'0.75rem', fontWeight:600, background: invoice.isPaid ? '#dcfce7' : '#fef2f2', color: invoice.isPaid ? '#16a34a' : '#dc2626' }}>{invoice.isPaid ? 'Paid' : 'Unpaid'}</span>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default InvoiceDetail
