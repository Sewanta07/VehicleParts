import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Bell, 
  Package, 
  CreditCard, 
  CheckCircle2, 
  Clock, 
  Filter, 
  Trash2, 
  MoreVertical,
  Inbox,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  X
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Layout from '../../components/Layout'
import api from '../../services/api'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'

const Notifications = () => {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all, unread

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications')
      setNotifications(res.data || [])
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  useEffect(() => { fetchNotifications() }, [])

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`)
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
    } catch (err) {
      console.error(err)
    }
  }

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all')
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
    } catch (err) {
      console.error(err)
    }
  }

  const filtered = notifications.filter(n => filter === 'all' || !n.isRead)
  const unreadCount = notifications.filter(n => !n.isRead).length

  const getNotificationConfig = (type) => {
    switch (type) {
      case 'LowStock': 
        return { icon: Package, color: 'text-rose-500', bg: 'bg-rose-500/10', label: 'Inventory Alert' }
      case 'CreditReminder': 
        return { icon: CreditCard, color: 'text-orange-500', bg: 'bg-orange-500/10', label: 'Financial Reminder' }
      default: 
        return { icon: Bell, color: 'text-blue-500', bg: 'bg-blue-500/10', label: 'System Alert' }
    }
  }

  return (
    <Layout 
      title="Notifications" 
      subtitle="Stay updated with stock alerts and messages."
    >
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl w-fit">
            <button 
              onClick={() => setFilter('all')}
              className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${filter === 'all' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              All Notifications
            </button>
            <button 
              onClick={() => setFilter('unread')}
              className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${filter === 'unread' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Unread
              {unreadCount > 0 && <span className="w-4 h-4 bg-orange-500 text-white text-[8px] rounded-full flex items-center justify-center">{unreadCount}</span>}
            </button>
          </div>

          <div className="flex gap-2">
            {unreadCount > 0 && (
              <Button 
                variant="outline" 
                size="sm" 
                icon={CheckCircle2} 
                onClick={markAllAsRead}
                className="text-xs font-black uppercase tracking-widest"
              >
                Clear All Unread
              </Button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="py-24 text-center space-y-4">
            <div className="w-12 h-12 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin mx-auto" />
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Loading...</p>
          </div>
        ) : filtered.length === 0 ? (
          <Card className="py-24 border-none shadow-xl text-center bg-slate-50/50 dark:bg-slate-900/50">
            <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl shadow-lg flex items-center justify-center mx-auto mb-6 text-slate-300">
              <Inbox size={24} />
            </div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">No notifications</h3>
            <p className="text-sm text-slate-400 font-medium">Everything looks good.</p>
          </Card>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-3"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((n, idx) => {
                const config = getNotificationConfig(n.type)
                return (
                  <motion.div
                    key={n.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <Card 
                      className={`p-0 border-none shadow-lg overflow-hidden transition-all duration-300 group cursor-pointer ${n.isRead ? 'bg-white dark:bg-slate-900 opacity-75 hover:opacity-100' : 'bg-white dark:bg-slate-900 ring-1 ring-orange-500/20 shadow-orange-500/5'}`}
                      onClick={() => !n.isRead && markAsRead(n.id)}
                    >
                      <div className="flex items-stretch">
                        {/* Status Bar */}
                        <div className={`w-1.5 ${n.isRead ? 'bg-slate-200 dark:bg-slate-800' : 'bg-orange-500'}`} />
                        
                        <div className="flex-1 p-5 flex items-center gap-5">
                          <div className={`w-12 h-12 rounded-2xl ${config.bg} ${config.color} flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform`}>
                            <config.icon size={22} />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-1">
                              <span className={`text-[10px] font-black uppercase tracking-widest ${config.color}`}>
                                {config.label}
                              </span>
                              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold">
                                <Clock size={10} />
                                {new Date(n.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} at {new Date(n.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </div>
                            <p className={`text-sm leading-relaxed ${n.isRead ? 'text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white font-bold'}`}>
                              {n.message}
                            </p>
                          </div>

                          <div className="flex items-center gap-4">
                            {!n.isRead && (
                              <button 
                                onClick={(e) => { e.stopPropagation(); markAsRead(n.id) }}
                                className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-orange-500 hover:bg-orange-500/10 transition-all opacity-0 group-hover:opacity-100"
                              >
                                <CheckCircle2 size={16} />
                              </button>
                            )}
                            <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-300 hover:text-slate-500 transition-all">
                              <MoreVertical size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </motion.div>
        )}

        <div className="pt-8 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
          <div className="flex items-center gap-2">
            <ShieldCheck size={14} className="text-emerald-500" />
            Secure Connection
          </div>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-orange-500 transition-colors">Preferences</a>
            <a href="#" className="hover:text-orange-500 transition-colors">Archive</a>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default Notifications

