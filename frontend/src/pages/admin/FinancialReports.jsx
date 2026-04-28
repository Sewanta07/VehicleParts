import Layout from '../../components/Layout'

const summaryCards = [
  { label:'Total Revenue', value:'Rs 2,45,000', color:'#10B981', bg:'#ECFDF5' },
  { label:'Total Expenses', value:'Rs 1,82,000', color:'#EF4444', bg:'#FEF2F2' },
  { label:'Net Profit', value:'Rs 63,000', color:'#4F46E5', bg:'#EEF2FF' },
  { label:'Pending Payments', value:'Rs 28,500', color:'#F59E0B', bg:'#FFFBEB' },
]

const monthlyData = [
  { month:'Oct', revenue:32000, expense:24000 },
  { month:'Nov', revenue:38000, expense:28000 },
  { month:'Dec', revenue:45000, expense:31000 },
  { month:'Jan', revenue:28000, expense:22000 },
  { month:'Feb', revenue:42000, expense:30000 },
  { month:'Mar', revenue:36000, expense:26000 },
  { month:'Apr', revenue:24000, expense:21000 },
]

export default function FinancialReports() {
  const maxVal = Math.max(...monthlyData.map(d => d.revenue))

  return (
    <Layout title="Financial Reports" subtitle="Track your revenue, expenses, and profit margins.">
      {/* Summary */}
      <div className="stats-grid" style={{ marginBottom:24 }}>
        {summaryCards.map(c => (
          <div key={c.label} className="stat-card">
            <div style={{ width:10, height:10, borderRadius:'50%', background:c.color, marginBottom:12 }}/>
            <div className="stat-label">{c.label}</div>
            <div className="stat-value" style={{ color:c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      {/* Revenue vs Expense Chart */}
      <div className="card" style={{ marginBottom:24 }}>
        <div className="card-header">
          <h4 style={{ margin:0 }}>Revenue vs Expenses</h4>
          <div style={{ display:'flex', gap:16, fontSize:12 }}>
            <span style={{ display:'flex', alignItems:'center', gap:4 }}><span style={{ width:10, height:10, borderRadius:3, background:'#4F46E5' }}/> Revenue</span>
            <span style={{ display:'flex', alignItems:'center', gap:4 }}><span style={{ width:10, height:10, borderRadius:3, background:'#E0E7FF' }}/> Expenses</span>
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'flex-end', gap:16, height:200, padding:'0 8px' }}>
          {monthlyData.map((d, i) => (
            <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
              <div style={{ display:'flex', gap:3, alignItems:'flex-end', width:'100%', justifyContent:'center' }}>
                <div style={{ width:'40%', height:`${(d.revenue/maxVal)*170}px`, borderRadius:'4px 4px 0 0', background:'linear-gradient(180deg, #4F46E5, #7C3AED)', minHeight:4 }}/>
                <div style={{ width:'40%', height:`${(d.expense/maxVal)*170}px`, borderRadius:'4px 4px 0 0', background:'#E0E7FF', minHeight:4 }}/>
              </div>
              <span style={{ fontSize:10, color:'#9CA3AF' }}>{d.month}</span>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}
