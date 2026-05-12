import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Users, 
  TrendingUp, 
  AlertCircle, 
  ChevronRight, 
  Search, 
  FileText, 
  DollarSign, 
  Clock, 
  Calendar,
  BarChart3,
  PieChart as PieChartIcon,
  Filter,
  Download
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Layout from '../../components/Layout'
import { getRegularCustomers, getHighSpenders, getPendingCredits } from '../../services/customerReportService'
import { Link, useNavigate } from 'react-router-dom'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Table from '../../components/ui/Table'
import Button from '../../components/ui/Button'

const CustomerReports = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('regulars')
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchReport = async (type) => {
    setLoading(true)
    setError('')
    try {
      let res;
      if (type === 'regulars') res = await getRegularCustomers()
      else if (type === 'highSpenders') res = await getHighSpenders()
      else if (type === 'pendingCredits') res = await getPendingCredits()
      
      setData(res.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load report data.')
      setData([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchReport(activeTab) }, [activeTab])

  const tabs = [
    { id: 'regulars', label: 'Regular Clients', icon: Users, desc: 'Frequent customers with 5+ lifetime purchases' },
    { id: 'highSpenders', label: 'High Spenders', icon: TrendingUp, desc: 'Top 10 tier clients by accumulated transaction value' },
    { id: 'pendingCredits', label: 'Credit Risk', icon: AlertCircle, desc: 'Active accounts with outstanding ledger balances' }
  ]

  const getColumns = () => {
    const base = [
      { 
        header: 'Full Name', 
        accessor: (row) => (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center font-bold text-xs">
              {row.fullName.charAt(0)}
            </div>
            <span className="font-bold text-slate-900 dark:text-white">{row.fullName}</span>
          </div>
        ) 
      },
      { header: 'Contact', accessor: (row) => <span className="text-slate-500 text-xs font-medium">{row.phone}</span> }
    ]

    if (activeTab === 'regulars') {
      base.push(
        { header: 'Total Visits', accessor: (row) => <Badge variant="secondary">{row.totalVisits} sessions</Badge> },
        { header: 'Last Visit', accessor: (row) => <span className="text-slate-500 text-xs">{new Date(row.lastVisit).toLocaleDateString()}</span> }
      )
    } else if (activeTab === 'highSpenders') {
      base.push(
        { header: 'Total Spent', accessor: (row) => <span className="font-black text-slate-900 dark:text-white">Rs {row.totalSpent?.toLocaleString()}</span> },
        { header: 'Volume', accessor: (row) => <Badge variant="secondary">{row.totalInvoices} Invoices</Badge> }
      )
    } else if (activeTab === 'pendingCredits') {
      base.push(
        { header: 'Email', accessor: (row) => <span className="text-slate-500 text-xs">{row.email}</span> },
        { header: 'Outstanding', accessor: (row) => <span className="font-black text-rose-500">Rs {row.creditBalance?.toLocaleString()}</span> },
        { header: 'Aging', accessor: (row) => <Badge variant="danger">{row.daysOverdue} Days</Badge> }
      )
    }

    base.push({
      header: 'Audit',
      accessor: (row) => (
        <Button 
          variant="outline" 
          size="sm" 
          icon={ChevronRight}
          onClick={() => navigate(`/staff/customer/${row.customerId}/history`)}
        >
          View Records
        </Button>
      )
    })

    return base
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  }

  const item = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  }

  return (
    <Layout 
      title="Customer Reports" 
      subtitle="Detailed analysis of customer behavior, spending, and credit status."
    >
      <div className="space-y-8">
        {/* Navigation Tabs */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 self-start">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === tab.id 
                    ? 'bg-white dark:bg-slate-800 text-orange-500 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <tab.icon size={14} />
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" icon={Download} size="sm">Export Report</Button>
            <Button variant="outline" icon={Filter} size="sm">Adjust Filters</Button>
          </div>
        </div>

        {/* Highlights Row */}
        <motion.div 
          variants={container}
          initial="hidden"
          animate="show"
          key={activeTab}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <motion.div variants={item}>
            <Card className="p-6 border-none shadow-xl bg-gradient-to-br from-orange-500 to-rose-600 text-white overflow-hidden relative">
              <BarChart3 className="absolute -bottom-4 -right-4 opacity-10" size={120} />
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 mb-1">Active Metric</p>
              <h3 className="text-xl font-black mb-4">{tabs.find(t => t.id === activeTab)?.label}</h3>
              <p className="text-sm font-medium opacity-90 leading-relaxed">
                {tabs.find(t => t.id === activeTab)?.desc}
              </p>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="p-6 flex items-center gap-4 h-full">
              <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-500">
                <Users size={24} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">Segment Count</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{data.length}</p>
                <p className="text-[10px] text-slate-400 font-medium">Qualified profiles</p>
              </div>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="p-6 flex items-center gap-4 h-full">
              <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500">
                <PieChartIcon size={24} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">Share of Total</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white">
                  {((data.length / 50) * 100).toFixed(1)}%
                </p>
                <p className="text-[10px] text-slate-400 font-medium">Of active registry</p>
              </div>
            </Card>
          </motion.div>
        </motion.div>

        {/* Report Data Table */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="p-0 border-none shadow-2xl overflow-hidden">
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col md:flex-row items-center justify-between gap-4">
                <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText size={18} className="text-orange-500" /> Customer List
                </h4>
                <div className="relative w-full md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                  <input 
                    placeholder="Search in segment..." 
                    className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-orange-500 transition-all"
                  />
                </div>
              </div>

              <Table 
                columns={getColumns()} 
                data={data} 
                loading={loading}
              />

              {!loading && data.length === 0 && (
                <div className="text-center py-20">
                  <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                    <Filter size={24} />
                  </div>
                  <p className="text-sm font-bold text-slate-400 italic">No records qualified for this segment criteria.</p>
                </div>
              )}
            </Card>
          </motion.div>
        </AnimatePresence>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 text-rose-500 flex items-center gap-3">
            <AlertCircle size={20} />
            <p className="text-sm font-bold">{error}</p>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default CustomerReports

