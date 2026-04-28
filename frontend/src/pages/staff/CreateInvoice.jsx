import Layout from '../../components/Layout'

export default function CreateInvoice() {
  return (
    <Layout title="Create Invoice" subtitle="Generate a new sales invoice.">
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:20 }}>
        {/* Invoice Form */}
        <div className="card">
          <h4 style={{ margin:'0 0 16px' }}>Invoice Details</h4>
          <div className="input-group">
            <label>Customer</label>
            <select><option value="">Select customer...</option><option>Ram Sharma</option><option>Sita Devi</option><option>Hari Prasad</option></select>
          </div>

          <h4 style={{ margin:'16px 0 12px', fontSize:14 }}>Add Parts</h4>
          <div style={{ background:'#F9FAFB', borderRadius:12, padding:16, marginBottom:16 }}>
            <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr auto', gap:10, alignItems:'end' }}>
              <div className="input-group" style={{ marginBottom:0 }}>
                <label>Part</label>
                <select><option value="">Select part...</option><option>Brake Pad Set</option><option>Oil Filter</option><option>Spark Plug</option></select>
              </div>
              <div className="input-group" style={{ marginBottom:0 }}>
                <label>Qty</label>
                <input type="number" defaultValue="1" min="1" />
              </div>
              <div className="input-group" style={{ marginBottom:0 }}>
                <label>Price</label>
                <input value="Rs 2,500" readOnly style={{ background:'#E5E7EB' }} />
              </div>
              <button className="btn btn-primary" style={{ marginBottom:0 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </button>
            </div>
          </div>

          {/* Items Table */}
          <div className="table-container">
            <table>
              <thead><tr><th>Part</th><th>Qty</th><th>Price</th><th>Total</th><th></th></tr></thead>
              <tbody>
                <tr>
                  <td>Brake Pad Set</td><td>2</td><td>Rs 2,500</td>
                  <td style={{ fontWeight:500 }}>Rs 5,000</td>
                  <td><button className="btn btn-sm" style={{ background:'#FEF2F2', color:'#DC2626', border:'none', padding:'4px 8px' }}>✕</button></td>
                </tr>
                <tr>
                  <td>Oil Filter</td><td>1</td><td>Rs 450</td>
                  <td style={{ fontWeight:500 }}>Rs 450</td>
                  <td><button className="btn btn-sm" style={{ background:'#FEF2F2', color:'#DC2626', border:'none', padding:'4px 8px' }}>✕</button></td>
                </tr>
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
                <span style={{ color:'#6B7280' }}>Subtotal</span><span>Rs 5,450</span>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:14 }}>
                <span style={{ color:'#6B7280' }}>Tax (13%)</span><span>Rs 709</span>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:14 }}>
                <span style={{ color:'#6B7280' }}>Discount</span><span>-Rs 0</span>
              </div>
              <div style={{ height:1, background:'#E5E7EB', margin:'4px 0' }}/>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:18, fontWeight:700 }}>
                <span>Total</span><span style={{ color:'#4F46E5' }}>Rs 6,159</span>
              </div>
            </div>
            <button className="btn btn-primary btn-lg" style={{ width:'100%', marginTop:20 }}>
              Generate Invoice
            </button>
            <button className="btn btn-secondary" style={{ width:'100%', marginTop:8 }}>
              Save as Draft
            </button>
          </div>
        </div>
      </div>
    </Layout>
  )
}
