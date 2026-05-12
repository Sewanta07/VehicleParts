import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Settings2, 
  LayoutDashboard, 
  Package, 
  Truck, 
  FileText, 
  Users, 
  PieChart, 
  Bell, 
  LogOut,
  Menu,
  X,
  ChevronRight
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ui/ThemeToggle'
import NotificationBell from './ui/NotificationBell'
import AvatarCircle from './ui/AvatarCircle'

interface NavItem {
  label: string
  icon: any
  path: string
  badge?: string | number
}

interface NavSection {
  label: string
  items: NavItem[]
}

const AdminLayout: React.FC<{ children: React.ReactNode; title?: string }> = ({ children }) => {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [isSidebarOpen, setSidebarOpen] = useState(true)

  const navSections = [
    {
      label: 'OVERVIEW',
      items: [
        { label: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
      ]
    },
    {
      label: 'INVENTORY',
      items: [
        { label: 'Parts', icon: Package, path: '/admin/parts' },
        { label: 'Vendors', icon: Truck, path: '/admin/vendors' },
        { label: 'Purchase Invoices', icon: FileText, path: '/admin/purchase-invoices' },
      ]
    },
    {
      label: 'PEOPLE',
      items: [
        { label: 'Staff', icon: Users, path: '/admin/staff' },
      ]
    },
    {
      label: 'FINANCE',
      items: [
        { label: 'Financial Reports', icon: PieChart, path: '/admin/reports/financial' },
      ]
    },
    {
      label: 'SYSTEM',
      items: [
        { label: 'Notifications', icon: Bell, path: '/admin/notifications' },
      ]
    }
  ] as NavSection[]

  const initials = user?.fullName?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'AD'

  return (
    <div className="flex min-h-screen bg-bg transition-colors duration-200">
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 0, x: isSidebarOpen ? 0 : -260 }}
        className="fixed lg:relative z-50 h-screen bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-r border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col shadow-xl"
      >
        <div className="p-6 flex items-center gap-3 border-b border-slate-100 dark:border-slate-800">
          <div className="p-2 bg-orange-500 rounded-lg shadow-lg shadow-orange-500/20">
            <Settings2 size={24} className="text-white" />
          </div>
          <div>
            <h1 className="font-display font-black text-lg leading-tight text-slate-900 dark:text-white tracking-tight">Vehicle<span className="text-orange-500">Parts</span></h1>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-bold">Admin Portal</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-8 custom-scrollbar">
          {navSections.map((section, idx) => (
            <div key={idx} className="space-y-2">
              <h4 className="px-4 text-[10px] font-bold text-slate-400 tracking-[0.2em] uppercase">
                {section.label}
              </h4>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const isActive = location.pathname === item.path
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`group flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 ${
                        isActive 
                          ? 'bg-orange-50 dark:bg-orange-500/10 border-l-4 border-orange-500 text-orange-600 dark:text-orange-400' 
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5'
                      }`}
                    >
                      <item.icon size={20} className={isActive ? 'text-orange-500' : 'group-hover:translate-x-1 transition-transform'} />
                      <span className="text-sm font-medium">{item.label}</span>
                      {item.badge && (
                        <span className="ml-auto bg-danger text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <AvatarCircle name={user?.fullName || 'AD'} size="md" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate">{user?.fullName}</p>
              <p className="text-[10px] text-slate-400 uppercase font-bold">Administrator</p>
            </div>
            <button onClick={logout} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 shadow-sm">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 hover:bg-white/10 rounded-lg"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <span>Home</span>
              <ChevronRight size={14} />
              <span className="text-slate-900 dark:text-white font-medium capitalize">{location.pathname.split('/').pop()?.replace(/-/g, ' ')}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <NotificationBell />
            <AvatarCircle name={user?.fullName || 'AD'} size="sm" />
          </div>
        </header>

        <main className="flex-1 p-8 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
