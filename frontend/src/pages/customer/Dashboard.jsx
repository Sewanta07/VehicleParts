import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Car, 
  Calendar, 
  Package, 
  Star, 
  Wallet, 
  ChevronRight, 
  Edit3, 
  ArrowUpRight,
  TrendingUp,
  Settings,
  Bell,
  MapPin,
  Clock
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Layout from '../../components/Layout'
import { getMyAppointmentsHistory, getMyHistory, getMyProfile } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'

export default function CustomerDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState({ customer: null, invoices: [], appointments: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [profileRes, invoiceRes, appointmentRes] = await Promise.all([
          getMyProfile(),
          getMyHistory(),
          getMyAppointmentsHistory()
        ])

        setData({
          customer: profileRes.data || null,
          invoices: Array.isArray(invoiceRes.data) ? invoiceRes.data : [],
          appointments: Array.isArray(appointmentRes.data) ? appointmentRes.data : []
        })
      } catch {
        setData({ customer: null, invoices: [], appointments: [] })
        setError('Failed to load dashboard data. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const totalSpent = useMemo(
    () => (data.invoices || []).reduce((sum, inv) => sum + (inv.finalAmount || 0), 0),
    [data.invoices]
  )

  const vehicle = data.customer?.vehicles?.[0]
  const initials = (data.customer?.fullName || user?.fullName || 'C').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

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
      title="My Dashboard" 
      subtitle="Your personal hub for vehicle care and maintenance history."
    >
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-8"
      >
        {/* Profile & Loyalty Card */}
        <motion.div variants={item}>
          <Card className="overflow-hidden border-none bg-gradient-to-r from-orange-500 to-rose-500 text-white relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Star size={120} />
            </div>
            <div className="flex flex-col md:flex-row items-center gap-6 relative z-10 p-2">
              <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl font-black shadow-xl">
                {initials}
              </div>
              <div className="flex-1 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
                  <h2 className="text-2xl font-black tracking-tight">{data.customer?.fullName || user?.fullName}</h2>
                  <Badge variant="success" className="bg-white/20 text-white border-none backdrop-blur-sm">VIP Member</Badge>
                </div>
                <div className="flex flex-wrap justify-center md:justify-start gap-x-4 gap-y-1 text-sm font-medium text-white/80">
                  <span className="flex items-center gap-1"><Bell size={14}/> {data.customer?.email}</span>
                  {data.customer?.phone && <span className="flex items-center gap-1"><MapPin size={14}/> {data.customer.phone}</span>}
                </div>
              </div>
              <Button 
                variant="outline" 
                className="bg-white/10 hover:bg-white/20 text-white border-white/30 backdrop-blur-sm"
                icon={Edit3}
                onClick={() => navigate('/customer/profile')}
              >
                Edit Profile
              </Button>
            </div>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Vehicle Section */}
            <motion.div variants={item}>
              <Card 
                title="My Car" 
                subtitle="Details of your main vehicle"
                action={<Button variant="ghost" size="sm" icon={Settings}>Manage</Button>}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/50 group hover:border-orange-500/30 transition-all">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 rounded-xl bg-orange-500/10 text-orange-500 group-hover:scale-110 transition-transform">
                        <Car size={24} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Model & Make</p>
                        <h4 className="text-lg font-black text-slate-900 dark:text-white leading-tight">
                          {vehicle ? `${vehicle.make} ${vehicle.model}` : 'Not Registered'}
                        </h4>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Plate Number</span>
                        <span className="font-bold text-slate-900 dark:text-white">{vehicle?.vehicleNumber || '—'}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Model Year</span>
                        <span className="font-bold text-slate-900 dark:text-white">{vehicle?.year || '—'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/50 group hover:border-emerald-500/30 transition-all">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500 group-hover:scale-110 transition-transform">
                        <Clock size={24} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Service Status</p>
                        <h4 className="text-lg font-black text-slate-900 dark:text-white leading-tight">
                          {data.appointments[0] ? 'Scheduled' : 'Optimal'}
                        </h4>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Last Service</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {data.appointments[0]?.appointmentDate 
                            ? new Date(data.appointments[0].appointmentDate).toLocaleDateString() 
                            : 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Next Recommended</span>
                        <span className="font-bold text-emerald-500">Flexible</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>

            {/* Purchases List */}
            <motion.div variants={item}>
              <Card 
                title="Recent Purchases" 
                subtitle="Your latest part orders and services"
                action={<Link to="/customer/history" className="text-xs font-bold text-orange-500 hover:underline flex items-center gap-1">See All Orders <ArrowUpRight size={14}/></Link>}
              >
                <div className="space-y-4 mt-6">
                  {(data.invoices || []).slice(0, 3).map((p, i) => (
                    <div 
                      key={i} 
                      className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/50 hover:shadow-md transition-all group"
                    >
                      <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center text-orange-500 shadow-sm">
                        <Package size={24} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-orange-500 mb-0.5">INV-{(p.id || p.invoiceId)}</p>
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {(p.items || []).map((item) => item.part?.name || item.partName || 'Part').join(', ')}
                        </p>
                        <p className="text-[10px] text-slate-500 font-medium">Purchased on {new Date(p.date || p.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-base font-black text-slate-900 dark:text-white">Rs {Number(p.finalAmount || 0).toLocaleString()}</p>
                        <Badge variant="success" size="sm">Completed</Badge>
                      </div>
                      <ChevronRight size={18} className="text-slate-300 group-hover:text-orange-500 group-hover:translate-x-1 transition-all" />
                    </div>
                  ))}
                  {(!data.invoices || data.invoices.length === 0) && (
                    <div className="text-center py-12">
                      <p className="text-sm font-bold text-slate-500">No purchase records found.</p>
                    </div>
                  )}
                </div>
              </Card>
            </motion.div>
          </div>

          {/* Sidebar Column */}
          <div className="space-y-8">
            {/* Quick Stats Cards */}
            <motion.div variants={item}>
              <Card className="bg-slate-900 text-white border-none shadow-2xl overflow-hidden relative">
                <div className="absolute -bottom-4 -right-4 text-white/5">
                  <TrendingUp size={120} />
                </div>
                <div className="relative z-10">
                  <div className="p-3 rounded-xl bg-white/10 w-fit mb-4">
                    <Wallet size={24} className="text-emerald-400" />
                  </div>
                  <h3 className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-1">Total Spent</h3>
                  <p className="text-3xl font-black tracking-tight">Rs {totalSpent.toLocaleString()}</p>
                  <p className="text-xs text-slate-500 mt-2">Lifetime spending across {data.invoices.length} invoices</p>
                </div>
              </Card>
            </motion.div>

            {/* Quick Actions */}
            <motion.div variants={item}>
              <Card title="Quick Actions">
                <div className="grid grid-cols-1 gap-3 mt-4">
                  <Button 
                    className="w-full justify-between group" 
                    variant="outline"
                    onClick={() => navigate('/customer/appointments')}
                  >
                    <span className="flex items-center gap-3"><Calendar size={18}/> Book Service</span>
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </Button>
                  <Button 
                    className="w-full justify-between group" 
                    variant="outline"
                    onClick={() => navigate('/customer/part-requests')}
                  >
                    <span className="flex items-center gap-3"><Package size={18}/> Request Part</span>
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </Button>
                  <Button 
                    className="w-full justify-between group" 
                    variant="outline"
                    onClick={() => navigate('/customer/reviews')}
                  >
                    <span className="flex items-center gap-3"><Star size={18}/> Write Review</span>
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </Card>
            </motion.div>

            {/* Removed dummy Loyalty Info */}
          </div>
        </div>
      </motion.div>
    </Layout>
  )
}
