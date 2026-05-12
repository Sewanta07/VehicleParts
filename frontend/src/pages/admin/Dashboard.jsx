import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts'
import { 
  TrendingUp, 
  Users, 
  AlertTriangle, 
  FileText, 
  ArrowUpRight, 
  ArrowDownRight,
  MoreVertical,
  Download,
  Calendar,
  Package
} from 'lucide-react'
import { motion } from 'framer-motion'
import Layout from '../../components/Layout'
import { getInvoices, getSummaryReport } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Table from '../../components/ui/Table'
import Button from '../../components/ui/Button'

export default function AdminDashboard() {
  const { user } = useAuth()
  const [summary, setSummary] = useState({ totalCustomers: 0, totalSales: 0, lowStockItems: [], lowStockCount: 0 })
  const [recentSales, setRecentSales] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const [summaryRes, invoicesRes] = await Promise.all([getSummaryReport(), getInvoices()])
        setSummary(summaryRes.data)
        setRecentSales((invoicesRes.data || []).slice(0, 5))
      } catch {
        setRecentSales([])
        setError('Failed to load data. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const stats = [
    { 
      label: 'Total Revenue', 
      value: `Rs ${Number(summary.totalSales || 0).toLocaleString()}`, 
      icon: TrendingUp, 
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10'
    },
    { 
      label: 'Total Customers', 
      value: String(summary.totalCustomers || 0), 
      icon: Users, 
      color: 'text-blue-500',
      bg: 'bg-blue-500/10'
    },
    { 
      label: 'Low Stock Alerts', 
      value: String(summary.lowStockCount || 0), 
      icon: AlertTriangle, 
      color: 'text-amber-500',
      bg: 'bg-amber-500/10'
    },
    { 
      label: 'Total Invoices', 
      value: String(recentSales.length), 
      icon: FileText, 
      color: 'text-primary',
      bg: 'bg-orange-500/10'
    }
  ]

  const chartData = recentSales.length > 0 
    ? recentSales.map(sale => ({ 
        name: `INV-${sale.id}`, 
        amount: Number(sale.finalAmount || 0),
        customers: 1
      })).reverse()
    : Array.from({ length: 5 }).map((_, i) => ({ name: `Day ${i+1}`, amount: 0, customers: 0 }))

  const tableColumns = [
    { header: 'Invoice ID', accessor: (row) => <span className="font-bold text-slate-900 dark:text-white">#{row.id}</span> },
    { header: 'Customer', accessor: (row) => row.customer?.fullName || 'Guest' },
    { header: 'Amount', accessor: (row) => <span className="font-bold">Rs {Number(row.finalAmount || 0).toFixed(2)}</span> },
    { header: 'Date', accessor: (row) => new Date(row.date || row.createdAt).toLocaleDateString() },
    { 
      header: 'Status', 
      accessor: (row) => (
        <Badge variant={row.isPaid ? 'success' : 'warning'}>
          {row.isPaid ? 'Paid' : 'Pending'}
        </Badge>
      ) 
    }
  ]

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  }

  return (
    <Layout 
      title="Admin Dashboard" 
      subtitle={`Welcome back, ${user?.fullName || 'User'}! Monitor your business performance here.`}
    >
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-8"
      >
        {/* Top Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-500">
            <Calendar size={16} />
            <span>Today: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" icon={Download}>Export Data</Button>
            <Button size="sm" icon={TrendingUp}>View Growth</Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div key={i} variants={item}>
              <Card className="hover:border-primary/50 transition-all cursor-default">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                    <stat.icon size={24} />
                  </div>
                </div>
                <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-1">{stat.label}</h3>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{stat.value}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Main Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sales Chart */}
          <motion.div variants={item} className="lg:col-span-2">
            <Card title="Sales Growth" subtitle="Recent sales activity" className="h-full">
              <div className="h-[300px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(203, 213, 225, 0.1)" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 600 }} 
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 600 }} 
                      tickFormatter={(val) => `Rs ${val >= 1000 ? (val/1000).toFixed(1) + 'k' : val}`}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '16px', 
                        border: 'none', 
                        boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                        padding: '12px'
                      }} 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="amount" 
                      stroke="var(--primary)" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorAmount)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </motion.div>

          {/* Low Stock Panel */}
          <motion.div variants={item}>
            <Card 
              title="Stock Alerts" 
              subtitle="Items running low"
              className="h-full"
              action={<button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"><MoreVertical size={16}/></button>}
            >
              <div className="space-y-4 mt-4">
                {summary.lowStockItems?.length > 0 ? (
                  summary.lowStockItems.slice(0, 5).map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/50">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                          <Package size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">{item.name}</p>
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">Category: Universal</p>
                        </div>
                      </div>
                      <Badge variant="danger">{item.stockQuantity} Left</Badge>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <TrendingUp size={24} />
                    </div>
                    <p className="text-sm font-bold text-slate-500">Everything in stock</p>
                  </div>
                )}
                {summary.lowStockItems?.length > 5 && (
                  <button className="w-full py-2 text-xs font-bold text-primary hover:bg-orange-50 dark:hover:bg-orange-500/5 rounded-lg transition-colors">
                    View All {summary.lowStockCount} Alerts
                  </button>
                )}
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Recent Transactions Table */}
        <motion.div variants={item}>
          <Card 
            title="Recent Invoices" 
            subtitle="Latest business transactions"
            action={<Link to="/admin/purchase-invoices"><Button variant="ghost" size="sm">View Ledger</Button></Link>}
          >
            <div className="mt-4">
              <Table 
                columns={tableColumns} 
                data={recentSales} 
                loading={loading}
              />
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </Layout>
  )
}

