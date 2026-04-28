import Layout from '../../components/Layout'

const invoices = [
  { id:'INV-001', date:'Apr 28, 2026', items:['Brake Pad Set x2','Oil Filter x1'], total:'Rs 5,450', status:'Paid' },
  { id:'INV-002', date:'Mar 15, 2026', items:['Timing Belt x1'], total:'Rs 3,200', status:'Paid' },
  { id:'INV-003', date:'Feb 20, 2026', items:['Spark Plug x4','Air Filter x1'], total:'Rs 2,000', status:'Pending' },
  { id:'INV-004', date:'Jan 10, 2026', items:['Battery x1'], total:'Rs 8,500', status:'Paid' },
  { id:'INV-005', date:'Dec 05, 2025', items:['Wiper Blade Set x1'], total:'Rs 1,200', status:'Paid' },
]

export default function PurchaseHistory() {
  const totalSpent = 'Rs 20,350'

  return (
    <Layout title="Purchase History" subtitle="View all your past purchases and invoices.">
      {/* Summary */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:16, marginBottom:24 }}>
        <div className="stat-card">
          <div className="stat-label">Total Invoices</div>
          <div className="stat-value" style={{ fontSize:22 }}>{invoices.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Spent</div>
          <div className="stat-value" style={{ fontSize:22, color:'#4F46E5' }}>{totalSpent}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending</div>
          <div className="stat-value" style={{ fontSize:22, color:'#F59E0B' }}>{invoices.filter(i=>i.status==='Pending').length}</div>
        </div>
      </div>

      {/* Invoice Table */}
      <div className="card" style={{ padding:0 }}>
        <div style={{ padding:'16px 24px', borderBottom:'1px solid #F3F4F6', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <h4 style={{ margin:0 }}>All Invoices</h4>
          <div className="search-bar">
            <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input placeholder="Search invoices..." style={{ width:220, paddingLeft:34, padding:'7px 12px 7px 34px', border:'1.5px solid #E5E7EB', borderRadius:8, fontSize:12, background:'#F9FAFB' }} />
          </div>
        </div>
        <div className="table-container" style={{ border:'none' }}>
          <table>
            <thead><tr><th>Invoice</th><th>Date</th><th>Items</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              {invoices.map(inv => (
                <tr key={inv.id}>
                  <td style={{ fontWeight:500, color:'#4F46E5' }}>{inv.id}</td>
                  <td style={{ color:'#6B7280' }}>{inv.date}</td>
                  <td style={{ fontSize:13 }}>{inv.items.join(', ')}</td>
                  <td style={{ fontWeight:500 }}>{inv.total}</td>
                  <td><span className={`badge ${inv.status==='Paid'?'badge-success':'badge-warning'}`}>{inv.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  )
}
