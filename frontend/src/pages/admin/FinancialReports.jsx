import { useMemo, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingBag, 
  Percent, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight,
  Filter,
  Download,
  PieChart,
  Activity,
  Layers,
  ChevronRight,
  Search,
  PackageCheck,
  AlertCircle,
  FileBarChart
} from 'lucide-react'
import Layout from '../../components/Layout'
import { getFinancialReport } from '../../services/api'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Table from '../../components/ui/Table'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function FinancialReports() {
  const [type, setType] = useState('daily')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [report, setReport] = useState(null)

  const generate = async () => {
    setLoading(true)
    setError('')
    try {
      const params = type === 'daily'
        ? { type, date }
        : type === 'monthly'
          ? { type, year: Number(year), month: Number(month) }
          : { type, year: Number(year) }
      const res = await getFinancialReport(params)
      setReport(res.data)
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to generate report.')
    } finally {
      setLoading(false)
    }
  }

  // Auto-generate on load
  useEffect(() => {
    generate()
  }, [])

  const topParts = report?.topSellingParts || []
  const breakdown = report?.revenueBreakdown || []
  const maxBreakdown = useMemo(() => Math.max(100, ...breakdown.map((x) => Number(x.amount || x.revenue || 0))), [breakdown])

  const stats = [
    { 
      label: 'Gross Revenue', 
      value: `Rs ${Number(report?.totalRevenue || 0).toLocaleString()}`, 
      icon: DollarSign, 
      color: 'text-orange-500', 
      bg: 'bg-orange-500/10'
    },
    { 
      label: 'Total Invoices', 
      value: report?.totalInvoices || 0, 
      icon: ShoppingBag, 
      color: 'text-blue-500', 
      bg: 'bg-blue-500/10'
    },
    { 
      label: 'Loyalty Discounts', 
      value: `Rs ${Number(report?.totalDiscountsGiven || 0).toLocaleString()}`, 
      icon: Percent, 
      color: 'text-rose-500', 
      bg: 'bg-rose-500/10'
    },
    { 
      label: 'Total Units Sold', 
      value: topParts.reduce((sum, x) => sum + Number(x.quantitySold || 0), 0).toLocaleString(), 
      icon: Activity, 
      color: 'text-emerald-500', 
      bg: 'bg-emerald-500/10'
    }
  ]

  const tableColumns = [
    {
      header: 'Rank',
      accessor: (row, idx) => (
        <div className="flex items-center gap-3">
          <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black ${idx === 0 ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
            #{idx + 1}
          </div>
        </div>
      )
    },
    {
      header: 'Part Name',
      accessor: (row) => (
        <div className="flex flex-col">
          <span className="font-bold text-slate-900 dark:text-white">{row.partName}</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Part Item</span>
        </div>
      )
    },
    {
      header: 'Quantity Sold',
      accessor: (row) => (
        <div className="flex items-center gap-2">
          <Layers size={14} className="text-slate-400" />
          <span className="font-black text-slate-700 dark:text-slate-300">{row.quantitySold}</span>
        </div>
      )
    },
    {
      header: 'Revenue',
      accessor: (row) => (
        <div className="flex flex-col items-end">
          <span className="font-black text-slate-900 dark:text-white">Rs {Number(row.revenue || 0).toLocaleString()}</span>
          <div className="w-24 h-1 bg-slate-100 dark:bg-slate-800 rounded-full mt-1 overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(Number(row.revenue || 0) / (report?.totalRevenue || 1)) * 100}%` }}
              className="h-full bg-orange-500"
            />
          </div>
        </div>
      )
    }
  ]

  return (
    <Layout 
      title="Financial Reports" 
      subtitle="Detailed analysis of sales, revenue, and inventory performance."
    >
      <div className="space-y-8">
        {/* Controls Toolbar */}
        <Card className="p-4 border-none shadow-xl bg-slate-900 text-white">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6">
            <div className="flex items-center gap-2 p-1 bg-slate-800 rounded-xl">
              {['daily', 'monthly', 'yearly'].map((t) => (
                <button 
                  key={t} 
                  onClick={() => setType(t)}
                  className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${type === t ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'text-slate-400 hover:text-white'}`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {type === 'daily' && (
                <div className="flex items-center gap-3">
                  <Calendar size={18} className="text-orange-500" />
                  <input 
                    type="date" 
                    value={date} 
                    onChange={(e) => setDate(e.target.value)} 
                    className="bg-slate-800 border-none rounded-xl px-4 py-2 text-sm font-bold focus:ring-1 ring-orange-500 transition-all outline-none text-white"
                  />
                </div>
              )}
              {type === 'monthly' && (
                <div className="flex items-center gap-3">
                  <select 
                    value={month} 
                    onChange={(e) => setMonth(e.target.value)}
                    className="bg-slate-800 border-none rounded-xl px-4 py-2 text-sm font-bold outline-none"
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i+1} value={i+1}>{new Date(2000, i).toLocaleString('default', { month: 'long' })}</option>
                    ))}
                  </select>
                  <input 
                    type="number" 
                    value={year} 
                    onChange={(e) => setYear(e.target.value)} 
                    className="w-24 bg-slate-800 border-none rounded-xl px-4 py-2 text-sm font-bold outline-none text-white"
                  />
                </div>
              )}
              {type === 'yearly' && (
                <input 
                  type="number" 
                  value={year} 
                  onChange={(e) => setYear(e.target.value)} 
                  className="w-32 bg-slate-800 border-none rounded-xl px-4 py-2 text-sm font-bold outline-none text-white"
                />
              )}
              
              <Button 
                onClick={generate} 
                loading={loading}
                className="bg-white text-slate-900 hover:bg-slate-100 px-8 shadow-none"
                icon={BarChart3}
              >
                Sync Data
              </Button>
            </div>
          </div>
        </Card>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center gap-3">
            <AlertCircle size={20} />
            <p className="text-sm font-bold">{error}</p>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="p-6 border-none shadow-xl flex flex-col h-full group hover:shadow-2xl hover:shadow-orange-500/5 transition-all">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                    <stat.icon size={24} />
                  </div>
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{stat.value}</h3>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <Card className="lg:col-span-8 p-0 border-none shadow-2xl overflow-hidden bg-white dark:bg-slate-900">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
                  <Activity size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">Revenue Breakdown</h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{report?.period || 'Total Distribution'}</p>
                </div>
              </div>
              <Badge variant="secondary">Update Live</Badge>
            </div>
            
            <div className="p-8 h-[340px] flex items-end justify-between gap-2 md:gap-4 lg:gap-6 relative">
              {/* Grid Lines */}
              <div className="absolute inset-x-8 top-8 bottom-16 flex flex-col justify-between pointer-events-none opacity-50">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="border-t border-slate-100 dark:border-slate-800 w-full h-0" />
                ))}
              </div>

              {breakdown.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <p className="text-xs font-bold text-slate-400 italic">Insufficient data for visualization.</p>
                </div>
              )}

              {breakdown.map((d, i) => {
                const height = (Number(d.amount || d.revenue || 0) / maxBreakdown) * 200
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-4 group relative z-10">
                    <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-all scale-95 group-hover:scale-100 pointer-events-none">
                      <div className="bg-slate-900 text-white text-[10px] font-black px-2 py-1 rounded shadow-xl whitespace-nowrap">
                        Rs {Number(d.amount || d.revenue || 0).toLocaleString()}
                      </div>
                    </div>
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: `${Math.max(4, height)}px` }}
                      transition={{ type: 'spring', damping: 20, stiffness: 100, delay: i * 0.05 }}
                      className="w-full max-w-[40px] rounded-t-xl bg-gradient-to-t from-orange-600 to-orange-400 shadow-lg shadow-orange-500/20 group-hover:from-orange-500 group-hover:to-orange-300 transition-all cursor-pointer"
                    />
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter text-center h-4 line-clamp-1">{d.label}</span>
                  </div>
                )
              })}
            </div>
          </Card>

          <Card className="lg:col-span-4 p-0 border-none shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <TrendingUp size={20} />
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">Top Sellers</h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">High Demand Parts</p>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              {topParts.slice(0, 5).map((p, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black ${i === 0 ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'bg-slate-50 dark:bg-slate-800 text-slate-400'}`}>
                    0{i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black text-slate-900 dark:text-white truncate">{p.partName}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${(p.quantitySold / (topParts[0]?.quantitySold || 1)) * 100}%` }}
                          className="h-full bg-emerald-500"
                        />
                      </div>
                      <span className="text-[10px] font-black text-slate-400">{p.quantitySold}</span>
                    </div>
                  </div>
                </div>
              ))}
              {topParts.length === 0 && (
                <div className="py-12 text-center">
                  <p className="text-xs font-bold text-slate-300 italic">No sales activity recorded.</p>
                </div>
              )}
              <Button variant="ghost" size="sm" className="w-full text-xs font-black uppercase tracking-widest" icon={ChevronRight}>
                View Details
              </Button>
            </div>
          </Card>
        </div>

        {/* Full Breakdown Table */}
        <Card className="p-0 border-none shadow-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <FileBarChart size={20} />
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">Report Details</h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Comprehensive Financial Breakdown</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" icon={Download}>Export CSV</Button>
            </div>
          </div>
          <Table 
            columns={tableColumns} 
            data={topParts} 
            loading={loading}
          />
        </Card>
      </div>
    </Layout>
  )
}

