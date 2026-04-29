import { useEffect, useMemo, useState } from 'react'
import Layout from '../../components/Layout'
import { createPurchaseInvoice, getParts, getPurchaseInvoices, getVendors } from '../../services/api'

const emptyItem = { partId: '', quantity: 1, unitPrice: 0 }

export default function PurchaseInvoices() {
  const [invoices, setInvoices] = useState([])
  const [vendors, setVendors] = useState([])
  const [parts, setParts] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ vendorId: '', notes: '', items: [{ ...emptyItem }] })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    const [invoiceResult, vendorResult, partResult] = await Promise.allSettled([
      getPurchaseInvoices(),
      getVendors(),
      getParts()
    ])

    if (invoiceResult.status === 'fulfilled') {
      setInvoices(invoiceResult.value.data || [])
    } else {
      setInvoices([])
    }

    if (vendorResult.status === 'fulfilled') {
      setVendors(vendorResult.value.data || [])
    } else {
      setVendors([])
    }

    if (partResult.status === 'fulfilled') {
      setParts(partResult.value.data || [])
    } else {
      setParts([])
    }

    const errors = []
    if (invoiceResult.status === 'rejected') errors.push('purchase invoices')
    if (vendorResult.status === 'rejected') errors.push('vendors')
    if (partResult.status === 'rejected') errors.push('parts')
    if (errors.length > 0) {
      setError(`Failed to load: ${errors.join(', ')}. Please refresh.`)
    }

    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const updateItem = (idx, patch) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    }))
  }

  const addItem = () => setForm((prev) => ({ ...prev, items: [...prev.items, { ...emptyItem }] }))
  const removeItem = (idx) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx)
    }))
  }

  const lineSubtotals = form.items.map((item) => Number(item.quantity || 0) * Number(item.unitPrice || 0))
  const total = useMemo(() => lineSubtotals.reduce((sum, x) => sum + x, 0), [lineSubtotals])

  const onPartChange = (idx, partId) => {
    const selected = parts.find((p) => Number(p.id) === Number(partId))
    updateItem(idx, {
      partId,
      unitPrice: selected ? Number(selected.price) : 0
    })
  }

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const payload = {
        vendorId: Number(form.vendorId),
        notes: form.notes,
        items: form.items
          .filter((x) => x.partId && Number(x.quantity) > 0 && Number(x.unitPrice) > 0)
          .map((x) => ({
            partId: Number(x.partId),
            quantity: Number(x.quantity),
            unitCost: Number(x.unitPrice)
          }))
      }
      await createPurchaseInvoice(payload)
      setSuccess('Purchase invoice created successfully.')
      setShowCreate(false)
      setForm({ vendorId: '', notes: '', items: [{ ...emptyItem }] })
      await load()
    } catch (e2) {
      setError(e2?.response?.data?.message || 'Failed to create purchase invoice.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Layout title="Purchase Invoices" subtitle="Restock inventory from vendors and track purchases.">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ color: '#6B7280', fontSize: 13 }}>Manage vendor purchases and stock increments</div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>Create Invoice</button>
      </div>
      {error && <div className="card" style={{ marginBottom: 10, color: '#DC2626' }}>{error}</div>}
      {success && <div className="card" style={{ marginBottom: 10, color: '#10B981' }}>{success}</div>}

      <div className="card" style={{ padding: 0 }}>
        <div className="table-container" style={{ border: 'none' }}>
          <table>
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Date</th>
                <th>Vendor</th>
                <th>Total</th>
                <th>Items</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={5}>Loading purchase invoices...</td></tr>}
              {!loading && invoices.length === 0 && <tr><td colSpan={5}>No purchase invoices found.</td></tr>}
              {!loading && invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td style={{ fontWeight: 600, color: '#4F46E5' }}>#{invoice.id}</td>
                  <td>{new Date(invoice.purchaseDate || invoice.date).toLocaleDateString()}</td>
                  <td>{invoice.vendor?.name || invoice.vendorName || '-'}</td>
                  <td style={{ fontWeight: 600 }}>Rs {Number(invoice.totalAmount || 0).toFixed(2)}</td>
                  <td>{invoice.items?.length || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showCreate && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 40
        }}>
          <form className="card" onSubmit={submit} style={{ width: 'min(980px, 95vw)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="card-header">
              <h4 style={{ margin: 0 }}>Create Purchase Invoice</h4>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowCreate(false)}>Close</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12, marginBottom: 14 }}>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label>Vendor</label>
                <select value={form.vendorId} onChange={(e) => setForm((prev) => ({ ...prev, vendorId: e.target.value }))} required>
                  <option value="">Select vendor</option>
                  {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
                {vendors.length === 0 && (
                  <small style={{ color: '#DC2626' }}>
                    No vendors found. Please create a vendor first from Vendor Management.
                  </small>
                )}
              </div>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label>Notes</label>
                <input value={form.notes} onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))} placeholder="Optional notes" />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {form.items.map((item, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto', gap: 10, alignItems: 'end' }}>
                  <div className="input-group" style={{ marginBottom: 0 }}>
                    <label>Part</label>
                    <select value={item.partId} onChange={(e) => onPartChange(idx, e.target.value)} required>
                      <option value="">Select part</option>
                      {parts.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (Stock: {p.stockQuantity})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="input-group" style={{ marginBottom: 0 }}>
                    <label>Quantity</label>
                    <input type="number" min={1} value={item.quantity} onChange={(e) => updateItem(idx, { quantity: Number(e.target.value) })} required />
                  </div>
                  <div className="input-group" style={{ marginBottom: 0 }}>
                    <label>Unit Price</label>
                    <input type="number" min={0.01} step="0.01" value={item.unitPrice} onChange={(e) => updateItem(idx, { unitPrice: Number(e.target.value) })} required />
                  </div>
                  <div style={{ paddingBottom: 9, fontWeight: 600 }}>
                    Rs {Number(lineSubtotals[idx] || 0).toFixed(2)}
                  </div>
                  <button type="button" className="btn btn-sm" style={{ background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }} onClick={() => removeItem(idx)} disabled={form.items.length === 1}>Remove</button>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button type="button" className="btn btn-secondary" onClick={addItem}>Add Another Item</button>
              <div style={{ fontSize: 18, fontWeight: 700 }}>Total: Rs {total.toFixed(2)}</div>
            </div>

            <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving || !form.vendorId || form.items.length === 0 || vendors.length === 0}>
                {saving ? 'Saving...' : 'Create Purchase Invoice'}
              </button>
            </div>
          </form>
        </div>
      )}
    </Layout>
  )
}
