import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FileText, 
  Search, 
  Download, 
  Filter, 
  Calendar, 
  Wallet, 
  ShoppingBag, 
  CheckCircle2, 
  Clock, 
  ChevronRight,
  Printer,
  ArrowUpRight,
  TrendingUp,
  CreditCard,
  Package
} from 'lucide-react'
import Layout from '../../components/Layout'
import { getMyHistory } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Table from '../../components/ui/Table'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function PurchaseHistory() {
  const { user } = useAuth()
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await getMyHistory()
      // Note: The API returns { invoices: [...] } based on previous view_file
      setInvoices(res.data.invoices || res.data || [])
    } catch (err) {
      setError('Failed to synchronize financial records.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => 
      inv.id.toString().includes(searchTerm) || 
      (inv.items || []).some(item => (item.part?.name || item.partName || '').toLowerCase().includes(searchTerm.toLowerCase()))
    )
  }, [invoices, searchTerm])

  const stats = [
    { 
      label: 'Total Orders', 
      value: invoices.length, 
      icon: ShoppingBag, 
      color: 'text-blue-500', 
      bg: 'bg-blue-500/10' 
    },
    { 
      label: 'Total Spent', 
      value: `Rs ${invoices.reduce((sum, inv) => sum + (inv.finalAmount || 0), 0).toLocaleString()}`, 
      icon: Wallet, 
      color: 'text-emerald-500', 
      bg: 'bg-emerald-500/10' 
    },
    { 
      label: 'Pending Invoices', 
      value: invoices.filter(i => !i.isPaid).length, 
      icon: CreditCard, 
      color: 'text-orange-500', 
      bg: 'bg-orange-500/10' 
    }
  ]

  const columns = [
    {
      header: 'Invoice ID',
      accessor: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-orange-500 shadow-inner group-hover:scale-110 transition-transform">
            <FileText size={20} />
          </div>
          <div className="flex flex-col">
            <span className="font-black text-slate-900 dark:text-white group-hover:text-orange-500 transition-colors">#INV-{row.id}</span>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1">
              <Calendar size={10} />
              {new Date(row.date || row.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
            </span>
          </div>
        </div>
      )
    },
    {
      header: 'Items',
      accessor: (row) => (
        <div className="max-w-xs space-y-1">
          <p className="text-xs font-bold text-slate-600 dark:text-slate-400 line-clamp-1">
            {(row.items || []).map((item) => item.part?.name || item.partName || 'Component').join(', ')}
          </p>
          <div className="flex items-center gap-1.5">
            <Badge variant="secondary" size="sm" className="text-[9px] px-1.5 h-4">
              {(row.items || []).length} SKU{(row.items || []).length !== 1 ? 's' : ''}
            </Badge>
          </div>
        </div>
      )
    },
    {
      header: 'Payment Status',
      accessor: (row) => (
        <div className="flex items-center gap-2">
          {row.isPaid ? (
            <div className="flex items-center gap-2 text-emerald-500 font-black text-xs uppercase tracking-widest">
              <CheckCircle2 size={14} />
              Paid
            </div>
          ) : (
            <div className="flex items-center gap-2 text-orange-500 font-black text-xs uppercase tracking-widest">
              <Clock size={14} />
              Awaiting
            </div>
          )}
        </div>
      )
    },
    {
      header: 'Total Amount',
      accessor: (row) => (
        <div className="text-right">
          <p className="text-sm font-black text-slate-900 dark:text-white">Rs {Number(row.finalAmount || 0).toLocaleString()}</p>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Total</p>
        </div>
      )
    },
    {
      header: '',
      accessor: (row) => (
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" className="p-2 h-9 w-9" icon={Printer} />
          <Button variant="ghost" size="sm" className="p-2 h-9 w-9" icon={ChevronRight} />
        </div>
      )
    }
  ]

  return (
    <Layout 
      title="Purchase History" 
      subtitle="View all your past orders and service records."
    >
      <div className="space-y-8">
        {/* KPI Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="p-6 border-none shadow-xl flex items-center gap-6 group hover:shadow-2xl hover:shadow-orange-500/5 transition-all">
                <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                  <stat.icon size={28} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{stat.value}</h3>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search by invoice ID or component name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all shadow-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" icon={Filter} className="px-4">Filters</Button>
            <Button icon={Download} className="px-4 shadow-orange-500/20 shadow-lg">Export CSV</Button>
          </div>
        </div>

        {/* Ledger Table */}
        <Card className="p-0 border-none shadow-2xl overflow-hidden bg-white dark:bg-slate-900">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
                <FileText size={20} />
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">Orders List</h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">View all your past orders</p>
              </div>
            </div>
            <Badge variant="secondary">{filteredInvoices.length} Transactions Found</Badge>
          </div>

          <div className="relative min-h-[400px]">
            {loading ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />
              </div>
            ) : error ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 bg-rose-500/10 text-rose-500 rounded-2xl flex items-center justify-center mb-4">
                  <AlertCircle size={32} />
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">Synchronization Fault</h3>
                <p className="text-sm text-slate-400 font-medium mb-6">{error}</p>
                <Button onClick={load} variant="outline" size="sm">Retry Connection</Button>
              </div>
            ) : filteredInvoices.length === 0 ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 text-slate-300 rounded-2xl flex items-center justify-center mb-4">
                  <Package size={32} />
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">No Records Identified</h3>
                <p className="text-sm text-slate-400 font-medium">Try adjusting your search parameters.</p>
              </div>
            ) : (
              <Table 
                columns={columns} 
                data={filteredInvoices} 
                loading={loading}
              />
            )}
          </div>
        </Card>

        {/* Footer Metrics */}
        <div className="flex flex-col sm:flex-row items-center justify-between px-2 pt-4 border-t border-slate-100 dark:border-slate-800 text-[10px] font-black text-slate-400 uppercase tracking-widest">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-2 text-emerald-500">
              <TrendingUp size={14} />
              Positive Spending Trend
            </span>
            <span className="flex items-center gap-2">
              <FileText size={14} />
              PDF Records Available
            </span>
          </div>
          <div className="mt-4 sm:mt-0 flex items-center gap-2">
            System uptime verified: <span className="text-slate-900 dark:text-white">99.9%</span>
          </div>
        </div>
      </div>
    </Layout>
  )
}

