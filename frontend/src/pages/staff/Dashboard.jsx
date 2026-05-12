import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { 
  UserPlus, 
  FileText, 
  Search, 
  History, 
  TrendingUp, 
  Clock, 
  ArrowRight,
  Car,
  ChevronRight,
  MoreHorizontal
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/Layout'
import { getCustomers, getInvoices } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'

export default function StaffDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [recentCustomers, setRecentCustomers] = useState([])
  const [todaySales, setTodaySales] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const [customersRes, invoicesRes] = await Promise.all([getCustomers(), getInvoices()])
        const customers = customersRes.data || []
        const invoices = invoicesRes.data || []
        
        setRecentCustomers(customers.slice(0, 5).map((c) => ({
          name: c.fullName,
          phone: c.phone,
          vehicle: c.vehicles?.[0] ? `${c.vehicles[0].make} ${c.vehicles[0].model}` : 'No vehicle registered',
          date: new Date(c.createdAt).toLocaleDateString(),
          initials: c.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        })))
        
        setTodaySales(invoices.slice(0, 5))
      } catch {
        setRecentCustomers([])
        setTodaySales([])
        setError('Failed to load data. Please check your connection.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const quickActions = [
    { 
      label: 'Register Customer', 
      desc: 'Add a new client to the system', 
      path: '/staff/register-customer', 
      icon: UserPlus,
      color: 'bg-orange-500',
      shadow: 'shadow-orange-500/20'
    },
    { 
      label: 'Create Invoice', 
      desc: 'Process a new sales transaction', 
      path: '/staff/create-invoice', 
      icon: FileText,
      color: 'bg-blue-500',
      shadow: 'shadow-blue-500/20'
    },
    { 
      label: 'Search Records', 
      desc: 'Find customer or vehicle records', 
      path: '/staff/search', 
      icon: Search,
      color: 'bg-emerald-500',
      shadow: 'shadow-emerald-500/20'
    },
    { 
      label: 'Past Invoices', 
      desc: 'View past transaction details', 
      path: '/staff/invoices', 
      icon: History,
      color: 'bg-purple-500',
      shadow: 'shadow-purple-500/20'
    }
  ]

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  }

  return (
    <Layout 
      title="Staff Dashboard" 
      subtitle={`Welcome back, ${user?.fullName || 'Staff'}! Here are your priority tasks for today.`}
    >
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-8"
      >
        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action, i) => (
            <motion.div 
              key={i} 
              variants={item}
              whileHover={{ y: -5 }}
              onClick={() => navigate(action.path)}
              className="cursor-pointer group"
            >
              <Card className="h-full border-transparent hover:border-primary/30 transition-all">
                <div className={`w-12 h-12 rounded-2xl ${action.color} ${action.shadow} flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}>
                  <action.icon size={24} />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">{action.label}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{action.desc}</p>
                <div className="flex items-center gap-1 text-primary text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                  Get Started <ArrowRight size={14} />
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Customers List */}
          <motion.div variants={item}>
            <Card 
              title="Recent Customers" 
              subtitle="Recently added customers"
              action={<Button variant="ghost" size="sm" onClick={() => navigate('/staff/search')}>View All</Button>}
            >
              <div className="space-y-4 mt-6">
                {recentCustomers.length > 0 ? (
                  recentCustomers.map((customer, i) => (
                    <div 
                      key={i} 
                      className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors group cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold text-sm">
                        {customer.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{customer.name}</p>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Car size={12} className="text-orange-500" />
                          <span className="truncate">{customer.vehicle}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{customer.date}</p>
                        <p className="text-[10px] text-slate-500">{customer.phone}</p>
                      </div>
                      <ChevronRight size={16} className="text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <p className="text-sm text-slate-500">No recent customers found.</p>
                  </div>
                )}
              </div>
            </Card>
          </motion.div>

          {/* Today's Sales Activity */}
          <motion.div variants={item}>
            <Card 
              title="Today's Activity" 
              subtitle="Recent sales activity"
              action={
                <div className="flex items-center gap-2">
                  <Badge variant="success">{todaySales.length} Invoices</Badge>
                  <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 transition-colors"><MoreHorizontal size={18} /></button>
                </div>
              }
            >
              <div className="space-y-4 mt-6">
                {todaySales.length > 0 ? (
                  todaySales.map((sale, i) => (
                    <div 
                      key={i} 
                      className="relative pl-6 border-l-2 border-slate-100 dark:border-slate-800 last:border-transparent"
                    >
                      <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white dark:bg-slate-950 border-2 border-orange-500" />
                      <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl mb-4 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="text-xs font-bold text-orange-500 uppercase tracking-tighter">New Invoice Created</p>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white">#{sale.id} - {sale.customer?.fullName || 'Guest'}</h4>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-black text-slate-900 dark:text-white">Rs {Number(sale.finalAmount || 0).toLocaleString()}</p>
                            <div className="flex items-center justify-end gap-1 text-[10px] text-slate-500">
                              <Clock size={10} /> {new Date(sale.date || sale.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-4">
                          <Badge variant={sale.isPaid ? 'success' : 'warning'} size="sm">
                            {sale.isPaid ? 'Paid' : 'Unpaid'}
                          </Badge>
                          <Button variant="ghost" size="xs" onClick={() => navigate(`/staff/invoice/${sale.id}`)}>Details</Button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                      <TrendingUp size={24} />
                    </div>
                    <p className="text-sm font-bold text-slate-500">No sales transactions today yet.</p>
                    <Button variant="outline" size="sm" className="mt-4" onClick={() => navigate('/staff/create-invoice')}>Create First Invoice</Button>
                  </div>
                )}
              </div>
            </Card>
          </motion.div>
        </div>
      </motion.div>
    </Layout>
  )
}

