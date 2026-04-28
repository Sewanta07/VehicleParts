import Layout from '../../components/Layout'

const invoices = [
  { id:'INV-001', date:'2026-04-28', items:['Brake Pad Set x2', 'Oil Filter x1'], total:'Rs 5,450', status:'Paid' },
  { id:'INV-002', date:'2026-03-15', items:['Timing Belt x1'], total:'Rs 3,200', status:'Paid' },
  { id:'INV-003', date:'2026-02-20', items:['Spark Plug x4', 'Air Filter x1'], total:'Rs 2,000', status:'Pending' },
]

export default function CustomerHistory() {
  return (
    <Layout title="Customer History" subtitle="View purchase history and vehicle details.">
      {/* Customer Info */}
      <div className="card" style={{ marginBottom:20 }}>
        <div style={{ display:'flex', alignItems:'center', gap:16 }}>
          <div style={{ width:56, height:56, borderRadius:14, background:'linear-gradient(135deg, #4F46E5, #7C3AED)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:600, color:'#fff' }}>R</div>
          <div style={{ flex:1 }}>
            <h3 style={{ margin:0 }}>Ram Sharma</h3>
            <p style={{ margin:'2px 0 0', fontSize:13 }}>ram@email.com · 9841234567</p>
          </div>
          <div style={{ textAlign:'right' }}>
            <div style={{ fontSize:12, color:'#9CA3AF' }}>Vehicle</div>
            <div style={{ fontSize:14, fontWeight:500 }}>Toyota Corolla — BA 1 PA 2345</div>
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
            <thead><tr><th>Invoice</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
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
