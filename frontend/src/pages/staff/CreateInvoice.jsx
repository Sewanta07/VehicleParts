import { useEffect, useMemo, useState } from 'react'
import Layout from '../../components/Layout'
import { createInvoice, getCustomers, getParts } from '../../services/api'

export default function CreateInvoice() {
  const [customers, setCustomers] = useState([])
  const [parts, setParts] = useState([])
  const [customerId, setCustomerId] = useState('')
  const [selectedPartId, setSelectedPartId] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [isCredit, setIsCredit] = useState(false)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const [customersRes, partsRes] = await Promise.all([getCustomers(), getParts()])
        setCustomers(customersRes.data)
        setParts(partsRes.data)
      } catch (err) {
        setIsError(true)
        setMessage(err?.response?.data?.message || 'Failed to load customers/parts.')
      }
    }
    load()
  }, [])

  const selectedPart = useMemo(
    () => parts.find((p) => p.id === Number(selectedPartId)),
    [parts, selectedPartId]
  )

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
    [items]
  )
  const discount = subtotal > 5000 ? subtotal * 0.1 : 0
  const total = subtotal - discount

  const addItem = () => {
    if (!selectedPart || quantity < 1) return
    if (quantity > selectedPart.stockQuantity) {
      setIsError(true)
      setMessage(`Only ${selectedPart.stockQuantity} units available in stock.`)
      return
    }
    const existing = items.find((i) => i.partId === selectedPart.id)
    if (existing) {
      const nextQuantity = existing.quantity + quantity
      if (nextQuantity > selectedPart.stockQuantity) {
        setIsError(true)
        setMessage(`Cannot add more than ${selectedPart.stockQuantity} units for ${selectedPart.name}.`)
        return
      }
      setItems(items.map((i) => i.partId === selectedPart.id ? { ...i, quantity: nextQuantity } : i))
    } else {
      setItems([...items, { partId: selectedPart.id, partName: selectedPart.name, quantity, unitPrice: selectedPart.price }])
    }
    setIsError(false)
    setMessage('')
    setQuantity(1)
    setSelectedPartId('')
  }

  const removeItem = (partId) => setItems(items.filter((i) => i.partId !== partId))

  const handleSubmit = async () => {
    if (!customerId || items.length === 0) return
    setLoading(true)
    setMessage('')
    setIsError(false)
    try {
      await createInvoice({
        customerId: Number(customerId),
        isCredit,
        createdByStaffId: 0,
        items: items.map((i) => ({ partId: i.partId, quantity: i.quantity }))
      })
      setItems([])
      setCustomerId('')
      setIsCredit(false)
      setMessage('Invoice created successfully.')
      setIsError(false)
    } catch (err) {
      const serverMessage =
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.response?.data?.errors?.[0]
      setMessage(serverMessage || 'Failed to create invoice.')
      setIsError(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout title="Create Invoice" subtitle="Generate a new sales invoice.">
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:20 }}>
        {/* Invoice Form */}
        <div className="card">
          <h4 style={{ margin:'0 0 16px' }}>Invoice Details</h4>
          {message && (
            <div
              style={{
                marginBottom: 10,
                fontSize: 13,
                color: isError ? '#DC2626' : '#16A34A'
              }}
            >
              {message}
            </div>
          )}
          <div className="input-group">
            <label>Customer</label>
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">Select customer...</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.fullName} ({c.phone})</option>
              ))}
            </select>
          </div>

          <h4 style={{ margin:'16px 0 12px', fontSize:14 }}>Add Parts</h4>
          <div style={{ background:'#F9FAFB', borderRadius:12, padding:16, marginBottom:16 }}>
            <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr auto', gap:10, alignItems:'end' }}>
              <div className="input-group" style={{ marginBottom:0 }}>
                <label>Part</label>
                <select value={selectedPartId} onChange={(e) => setSelectedPartId(e.target.value)}>
                  <option value="">Select part...</option>
                  {parts.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} (stock: {p.stockQuantity})</option>
                  ))}
                </select>
              </div>
              <div className="input-group" style={{ marginBottom:0 }}>
                <label>Qty</label>
                <input type="number" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} min="1" />
              </div>
              <div className="input-group" style={{ marginBottom:0 }}>
                <label>Price</label>
                <input value={selectedPart ? `Rs ${selectedPart.price}` : 'Rs 0'} readOnly style={{ background:'#E5E7EB' }} />
              </div>
              <button className="btn btn-primary" style={{ marginBottom:0 }} onClick={addItem} type="button">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </button>
            </div>
          </div>

          <label style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
            <input type="checkbox" checked={isCredit} onChange={(e) => setIsCredit(e.target.checked)} />
            Credit sale
          </label>

          {/* Items Table */}
          <div className="table-container">
            <table>
              <thead><tr><th>Part</th><th>Qty</th><th>Price</th><th>Total</th><th></th></tr></thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.partId}>
                    <td>{item.partName}</td><td>{item.quantity}</td><td>Rs {item.unitPrice}</td>
                    <td style={{ fontWeight:500 }}>Rs {item.quantity * item.unitPrice}</td>
                    <td><button className="btn btn-sm" onClick={() => removeItem(item.partId)} type="button" style={{ background:'#FEF2F2', color:'#DC2626', border:'none', padding:'4px 8px' }}>✕</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary */}
        <div>
          <div className="card" style={{ position:'sticky', top:88 }}>
            <h4 style={{ margin:'0 0 16px' }}>Summary</h4>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:14 }}>
                <span style={{ color:'#6B7280' }}>Subtotal</span><span>Rs {subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:14 }}>
                <span style={{ color:'#6B7280' }}>Loyalty Discount (10%)</span><span>-Rs {discount.toFixed(2)}</span>
              </div>
              <div style={{ height:1, background:'#E5E7EB', margin:'4px 0' }}/>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:18, fontWeight:700 }}>
                <span>Total</span><span style={{ color:'#4F46E5' }}>Rs {total.toFixed(2)}</span>
              </div>
            </div>
            <button className="btn btn-primary btn-lg" style={{ width:'100%', marginTop:20 }} onClick={handleSubmit} disabled={loading || !customerId || items.length === 0}>
              {loading ? 'Generating...' : 'Generate Invoice'}
            </button>
          </div>
        </div>
      </div>
    </Layout>
  )
}
