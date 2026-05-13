import { useNavigate, useLocation, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { 
  LayoutDashboard, 
  BarChart3, 
  Package, 
  Truck, 
  FileText, 
  Users, 
  Bell, 
  UserCircle,
  LogOut,
  Car,
  ChevronLeft,
  UserPlus,
  Search,
  History,
  Calendar,
  Star,
  Settings,
  HelpCircle,
  PieChart
} from 'lucide-react'

const Sidebar = ({ isOpen, setIsOpen }) => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const menuGroups = {
    Admin: [
      { label: 'Overview', items: [
        { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
        { label: 'Analytics', path: '/admin/reports', icon: PieChart },
      ]},
      { label: 'Inventory', items: [
        { label: 'Parts Catalog', path: '/admin/parts', icon: Package },
        { label: 'Vendors', path: '/admin/vendors', icon: Truck },
        { label: 'Procurement', path: '/admin/purchase-invoices', icon: FileText },
      ]},
      { label: 'System', items: [
        { label: 'Staff Management', path: '/admin/staff', icon: Users },
        { label: 'Notifications', path: '/admin/notifications', icon: Bell },
        { label: 'Help & Docs', path: '/help', icon: HelpCircle },
      ]}
    ],
    Staff: [
      { label: 'Operations', items: [
        { label: 'Dashboard', path: '/staff/dashboard', icon: LayoutDashboard },
        { label: 'All Customers', path: '/staff/customers', icon: Users },
        { label: 'New Invoice', path: '/staff/create-invoice', icon: FileText },
      ]},
      { label: 'Records', items: [
        { label: 'Sales History', path: '/staff/invoices', icon: History },
        { label: 'Search Records', path: '/staff/customers/search', icon: Search },
        { label: 'Daily Reports', path: '/staff/reports', icon: BarChart3 },
        { label: 'Assistance', path: '/help', icon: HelpCircle },
      ]}
    ],
    Customer: [
      { label: 'My Hub', items: [
        { label: 'Dashboard', path: '/customer/dashboard', icon: LayoutDashboard },
        { label: 'Orders', path: '/customer/history', icon: Package },
        { label: 'Appointments', path: '/customer/appointments', icon: Calendar },
      ]},
      { label: 'Support', items: [
        { label: 'Part Requests', path: '/customer/part-requests', icon: Settings },
        { label: 'My Reviews', path: '/customer/reviews', icon: Star },
        { label: 'Get Help', path: '/help', icon: HelpCircle },
      ]}
    ]
  }

  const currentGroups = menuGroups[user?.role] || menuGroups.Customer

  const sidebarVariants = {
    open: { width: 280, x: 0 },
    closed: { width: 88, x: 0 },
    mobileClosed: { x: -300 }
  }

  return (
    <>
      <motion.aside
        initial="open"
        animate={isOpen ? "open" : "closed"}
        variants={sidebarVariants}
        className="fixed lg:relative z-50 h-screen bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-colors duration-300 shadow-xl lg:shadow-none"
      >
        {/* Sidebar Header / Brand */}
        <div className="h-20 flex items-center px-6 border-b border-slate-100 dark:border-slate-800/50">
          <Link to="/" className="flex items-center gap-3">
            <div className="min-w-[40px] h-10 rounded-xl bg-gradient-to-tr from-orange-500 to-rose-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
              <Car size={22} strokeWidth={2.5} />
            </div>
            <AnimatePresence>
              {isOpen && (
                <motion.span 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="text-xl font-black text-slate-900 dark:text-white tracking-tight"
                >
                  Vehicle<span className="text-primary">Parts</span>
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
        </div>

        {/* Navigation Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden py-6 px-4 space-y-8 custom-scrollbar">
          {currentGroups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-2">
              {isOpen && (
                <motion.h4 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest"
                >
                  {group.label}
                </motion.h4>
              )}
              <div className="space-y-1">
                {group.items.map((item, iIdx) => {
                  const isActive = location.pathname === item.path
                  return (
                    <button
                      key={iIdx}
                      onClick={() => navigate(item.path)}
                      className={`
                        w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group
                        ${isActive 
                          ? 'bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 shadow-sm' 
                          : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900/50 hover:text-slate-900 dark:hover:text-white'}
                      `}
                    >
                      <div className={`
                        transition-transform duration-200 group-hover:scale-110
                        ${isActive ? 'text-primary' : 'text-slate-400'}
                      `}>
                        <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                      </div>
                      {isOpen && (
                        <motion.span 
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="text-sm font-bold whitespace-nowrap"
                        >
                          {item.label}
                        </motion.span>
                      )}
                      {isActive && isOpen && (
                        <motion.div 
                          layoutId="active-pill"
                          className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" 
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar Footer / User Profile */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800/50">
          <div className={`
            flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/50
            ${!isOpen && 'justify-center'}
          `}>
            <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-500">
              <UserCircle size={24} />
            </div>
            {isOpen && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 min-w-0"
              >
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate leading-tight">{user?.fullName}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter leading-tight">{user?.role}</p>
              </motion.div>
            )}
            {isOpen && (
              <button 
                onClick={logout}
                className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors"
              >
                <LogOut size={18} />
              </button>
            )}
          </div>
        </div>
      </motion.aside>
    </>
  )
}

export default Sidebar

