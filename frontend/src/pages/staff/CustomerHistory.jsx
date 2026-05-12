import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  User, 
  Mail, 
  Phone, 
  Car, 
  Receipt, 
  History, 
  Plus, 
  MailCheck, 
  AlertCircle, 
  ChevronRight,
  TrendingUp,
  CreditCard,
  Hash,
  Calendar,
  Clock
} from 'lucide-react'
import Layout from '../../components/Layout'
import { getCustomerHistory, sendInvoiceEmail } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Table from '../../components/ui/Table'
import Button from '../../components/ui/Button'

export default function CustomerHistory() {
  const { user } = useAuth()
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [emailStatus, setEmailStatus] = useState({ id: null, loading: false, message: '', type: '' })

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await getCustomerHistory(id)
        setData(res.data)
      } catch (err) {
        setError('Failed to load customer data.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const handleSendEmail = async (invoiceId) => {
    setEmailStatus({ id: invoiceId, loading: true, message: '', type: '' })
    try {
      const res = await sendInvoiceEmail(invoiceId)
      setEmailStatus({ 
        id: invoiceId, 
        loading: false, 
        message: res?.data?.message || 'Email sent successfully.', 
        type: 'success' 
      })
      setTimeout(() => setEmailStatus({ id: null, loading: false, message: '', type: '' }), 4000)
    } catch (err) {
      setEmailStatus({ 
        id: invoiceId, 
        loading: false, 
        message: err.response?.data?.message || 'Mail server error.', 
        type: 'error' 
      })
    }
  }

  if (loading) return <Layout><div className="flex items-center justify-center min-h-[400px]"><Clock className="animate-spin text-orange-500" /></div></Layout>
  
  if (error || !data?.customer) return (
    <Layout>
      <div className="text-center py-20">
        <AlertCircle size={48} className="mx-auto text-rose-500 mb-4" />
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">{error || 'Customer Not Found'}</h2>
        <Button variant="ghost" className="mt-4" onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    </Layout>
  )

  const { customer, vehicles = [], invoices = [] } = data
  const totalSpent = invoices.reduce((s, i) => s + i.finalAmount, 0)

  const tableColumns = [
    { 
      header: 'Invoice', 
      accessor: (row) => (
        <div className="flex items-center gap-2">
          <Receipt size={14} className="text-orange-500" />
          <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">#{row.id}</span>
        </div>
      ) 
    },
    { 
      header: 'Date', 
      accessor: (row) => (
        <div className="text-xs text-slate-500 font-medium">
          {new Date(row.date || row.createdAt).toLocaleDateString()}
        </div>
      ) 
    },
    { 
      header: 'Purchased Items', 
      accessor: (row) => (
        <div className="max-w-xs truncate text-xs font-medium text-slate-600">
          {(row.items || []).map((item) => `${item.part?.name || item.partName || item.partId}`).join(', ')}
        </div>
      ) 
    },
    { 
      header: 'Total Amount', 
      accessor: (row) => <span className="font-black text-slate-900 dark:text-white">Rs {row.finalAmount?.toLocaleString()}</span> 
    },
    { 
      header: 'Status', 
      accessor: (row) => <Badge variant={row.isPaid ? 'success' : 'warning'}>{row.isPaid ? 'Paid' : 'Pending'}</Badge> 
    },
    { 
      header: 'Action', 
      accessor: (row) => (
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            icon={Mail} 
            loading={emailStatus.id === row.id && emailStatus.loading}
            onClick={() => handleSendEmail(row.id)}
          >
            Email
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            icon={ChevronRight}
            onClick={() => navigate(`/staff/invoice/${row.id}`)}
          >
            View
          </Button>
        </div>
      ) 
    }
  ]

  return (
    <Layout 
      title="Customer Profile" 
      subtitle={`Detailed history and assets for ${customer.fullName}`}
    >
      <div className="space-y-8">
        {/* Header Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="md:col-span-2 p-6 flex items-center gap-6 border-none shadow-xl bg-gradient-to-br from-slate-900 to-slate-800 text-white">
            <div className="w-20 h-20 rounded-3xl bg-orange-500 flex items-center justify-center text-3xl font-black shadow-lg shadow-orange-500/20">
              {customer.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-black tracking-tight">{customer.fullName}</h2>
              <div className="flex flex-wrap gap-4 mt-2">
                <span className="flex items-center gap-1.5 text-xs text-slate-400 font-bold uppercase tracking-widest">
                  <Mail size={12} className="text-orange-500" /> {customer.email}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-slate-400 font-bold uppercase tracking-widest">
                  <Phone size={12} className="text-orange-500" /> {customer.phone}
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-6 flex flex-col justify-center">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-2">Total Spent</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white">Rs {totalSpent.toLocaleString()}</p>
            <div className="flex items-center gap-1 mt-1 text-emerald-500">
              <TrendingUp size={12} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">Lifetime spend</span>
            </div>
          </Card>

          <Card className="p-6 flex flex-col justify-center">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-2">Total Visits</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{invoices.length}</p>
            <div className="flex items-center gap-1 mt-1 text-blue-500">
              <History size={12} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">Transactions</span>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main History Table */}
          <div className="lg:col-span-2 space-y-6">
            <Card title="Order History" subtitle="Full purchase history and documentation">
              <div className="mt-4">
                <Table 
                  columns={tableColumns} 
                  data={invoices}
                  loading={false}
                />
                {invoices.length === 0 && (
                  <div className="text-center py-20">
                    <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                      <Receipt size={24} />
                    </div>
                    <p className="text-sm font-bold text-slate-400 italic">No transactions recorded for this client.</p>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Sidebar: Vehicles & Actions */}
          <div className="space-y-6">
            <Card title="Vehicles" subtitle="Linked vehicle details">
              <div className="space-y-4 mt-6">
                {vehicles.map((v, i) => (
                  <div key={i} className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 group hover:border-orange-500/50 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-orange-500 text-white shadow-lg shadow-orange-500/20">
                        <Car size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-black text-slate-900 dark:text-white truncate">{v.make} {v.model}</p>
                        <p className="text-xs text-slate-500 font-bold">{v.year}</p>
                      </div>
                      <Badge variant="secondary" className="font-mono">{v.vehicleNumber}</Badge>
                    </div>
                  </div>
                ))}
                {vehicles.length === 0 && (
                  <p className="text-xs text-slate-400 italic text-center py-4">No vehicles linked to this profile.</p>
                )}
                <Button variant="outline" icon={Plus} className="w-full">Link New Vehicle</Button>
              </div>
            </Card>

            <Card className="bg-orange-500/5 border-orange-500/20 p-6">
              <h4 className="text-xs font-black text-orange-600 uppercase tracking-widest mb-4">Quick Actions</h4>
              <div className="space-y-3">
                <Button 
                  className="w-full" 
                  icon={Receipt}
                  onClick={() => navigate('/staff/create-invoice')}
                >
                  Create Invoice
                </Button>
                <Button 
                  variant="secondary" 
                  className="w-full" 
                  icon={Mail}
                >
                  Contact Client
                </Button>
              </div>
            </Card>

            <AnimatePresence>
              {emailStatus.message && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className={`p-4 rounded-2xl flex items-center gap-3 text-xs font-bold ${emailStatus.type === 'success' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}
                >
                  {emailStatus.type === 'success' ? <MailCheck size={16} /> : <AlertCircle size={16} />}
                  {emailStatus.message}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Layout>
  )
}

