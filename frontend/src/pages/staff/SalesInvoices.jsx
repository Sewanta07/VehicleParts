import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  ExternalLink, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  DollarSign,
  User,
  Calendar as CalendarIcon
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Layout from '../../components/Layout'
import { getInvoices } from '../../services/api'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Table from '../../components/ui/Table'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

const SalesInvoices = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const loadInvoices = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await getInvoices()
        setInvoices(res.data || [])
      } catch (err) {
        setError('Failed to load sales history. Please check your connection.')
      } finally {
        setLoading(false)
      }
    }
    loadInvoices()
  }, [])

  const filtered = invoices.filter(inv => 
    (inv.customerName || inv.customer?.fullName || '').toLowerCase().includes(search.toLowerCase()) ||
    inv.id.toString().includes(search)
  )

  const stats = [
    { label: 'Total Revenue', value: `Rs ${invoices.reduce((s, i) => s + i.finalAmount, 0).toLocaleString()}`, icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Pending Collections', value: `Rs ${invoices.filter(i => !i.isPaid).reduce((s, i) => s + i.finalAmount, 0).toLocaleString()}`, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { label: 'Total Invoices', value: invoices.length, icon: FileText, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Discounted', value: invoices.filter(i => i.discountApplied).length, icon: DollarSign, color: 'text-rose-500', bg: 'bg-rose-500/10' }
  ]

  const tableColumns = [
    { 
      header: 'Invoice ID', 
      accessor: (row) => (
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
            <FileText size={16} />
          </div>
          <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">#{row.id}</span>
        </div>
      ) 
    },
    { 
      header: 'Customer', 
      accessor: (row) => (
        <div className="flex items-center gap-2">
          <User size={14} className="text-orange-500" />
          <span className="font-bold text-slate-900 dark:text-white">{row.customerName || row.customer?.fullName || 'Walk-in'}</span>
        </div>
      ) 
    },
    { 
      header: 'Date', 
      accessor: (row) => (
        <div className="flex items-center gap-2 text-slate-500 text-xs">
          <CalendarIcon size={14} />
          {new Date(row.date || row.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
      ) 
    },
    { 
      header: 'Total Amount', 
      accessor: (row) => (
        <div className="flex flex-col">
          <span className="font-black text-slate-900 dark:text-white">Rs {row.finalAmount?.toLocaleString()}</span>
          {row.discountApplied && (
            <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-tighter">
              Save Rs {row.discountAmount?.toLocaleString()}
            </span>
          )}
        </div>
      ) 
    },
    { 
      header: 'Status', 
      accessor: (row) => (
        <Badge variant={row.isPaid ? 'success' : 'danger'}>
          {row.isPaid ? 'Paid' : 'Unpaid'}
        </Badge>
      ) 
    },
    { 
      header: 'Action', 
      accessor: (row) => (
        <Button 
          variant="outline" 
          size="sm" 
          icon={ExternalLink}
          onClick={() => navigate(`/staff/invoice/${row.id}`)}
        >
          Details
        </Button>
      ) 
    }
  ]

  return (
    <Layout 
      title="Sales Invoices" 
      subtitle="View and manage all sales transactions."
    >
      <div className="space-y-8">
        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <Card key={i} className="py-4 px-6 flex items-center gap-4">
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                <stat.icon size={22} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-tight">{stat.label}</p>
                <p className="text-xl font-black text-slate-900 dark:text-white leading-tight">{stat.value}</p>
              </div>
            </Card>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors" size={18} />
            <input 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
              placeholder="Search by ID or customer name..." 
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-orange-500 transition-all shadow-sm"
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button variant="secondary" icon={Download}>Export PDF</Button>
            <Button variant="outline" icon={Filter}>Filters</Button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 text-rose-500 flex items-center gap-3">
            <AlertCircle size={20} />
            <p className="text-sm font-bold">{error}</p>
          </div>
        )}

        <Card className="p-0 border-none shadow-xl overflow-hidden">
          <Table 
            columns={tableColumns} 
            data={filtered} 
            loading={loading}
          />
          {!loading && filtered.length === 0 && (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                <FileText size={24} />
              </div>
              <p className="text-sm font-bold text-slate-400 italic">No matching records found.</p>
            </div>
          )}
        </Card>
      </div>
    </Layout>
  )
}

export default SalesInvoices

