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
  ChevronRight,
  Search,
  History,
  Calendar,
  Star,
  Settings,
  PieChart,
  Zap,
  ClipboardList,
  MessageSquare,
  CreditCard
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
        { label: 'Generate Invoice', path: '/admin/purchase-invoices', icon: FileText },
      ]},
      { label: 'Operations', items: [
        { label: 'Appointments', path: '/admin/appointments', icon: Calendar },
        { label: 'Part Requests', path: '/admin/part-requests', icon: ClipboardList },
        { label: 'Reviews', path: '/admin/reviews', icon: MessageSquare },
        { label: 'Credits', path: '/admin/credits', icon: CreditCard },
      ]},
      { label: 'System', items: [
        { label: 'Staff Management', path: '/admin/staff', icon: Users },
        { label: 'Notifications', path: '/admin/notifications', icon: Bell },
      ]}
    ],
    Staff: [
      { label: 'Operations', items: [
        { label: 'Dashboard', path: '/staff/dashboard', icon: LayoutDashboard },
        { label: 'All Customers', path: '/staff/customers', icon: Users },
        { label: 'New Invoice', path: '/staff/create-invoice', icon: FileText },
        { label: 'Register Customer', path: '/staff/customers/new', icon: Users },
        { label: 'Appointments', path: '/staff/appointments', icon: Calendar },
        { label: 'Part Requests', path: '/staff/part-requests', icon: ClipboardList },
      ]},
      { label: 'Records', items: [
        { label: 'Sales History', path: '/staff/invoices', icon: History },
        { label: 'Search Records', path: '/staff/customers/search', icon: Search },
        { label: 'Daily Reports', path: '/staff/reports', icon: BarChart3 },
      ]}
    ],
    Customer: [
      { label: 'My Hub', items: [
        { label: 'Dashboard', path: '/customer/dashboard', icon: LayoutDashboard },
        { label: 'Orders', path: '/customer/history', icon: Package },
        { label: 'Appointments', path: '/customer/appointments', icon: Calendar },
        { label: 'Predictions', path: '/customer/predictions', icon: Zap },
      ]},
      { label: 'Support', items: [
        { label: 'Part Requests', path: '/customer/part-requests', icon: Settings },
        { label: 'My Reviews', path: '/customer/reviews', icon: Star },
      ]}
    ]
  }

  const currentGroups = menuGroups[user?.role] || menuGroups.Customer

  const sidebarVariants = {
    open: { width: 280, x: 0 },
    closed: { width: 90, x: 0 },
    mobileClosed: { x: -300 }
  }
  return (
    <aside className={`h-full ${isOpen ? 'w-64' : 'w-20'} shrink-0 transition-all duration-300 text-slate-400 border-r border-slate-800 flex flex-col`} style={{ background: 'linear-gradient(180deg, #071129, #061025)' }}>
      {/* Brand / Logo Area */}
      <div className="h-20 flex items-center justify-between px-6 border-b border-slate-800">
        <Link to={user?.role ? `/${user.role.toLowerCase()}/dashboard` : '/'} className="flex items-center gap-3">
          <div className="min-w-[42px] h-[42px] rounded-xl flex items-center justify-center text-white" style={{ background: '#FF5A1F', boxShadow: '0 4px 14px rgba(255,90,31,0.35)' }}>
            <Car size={24} strokeWidth={2.5} />
          </div>
          <AnimatePresence>
            {isOpen && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex flex-col"
              >
                <span className="text-xl font-bold tracking-tight text-white leading-none">
                  VEHICLE<span className="text-primary">PARTS</span>
                </span>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mt-1">
                  Management
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </Link>

        {/* Toggle Button */}
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="text-slate-400 hover:text-white transition-colors ui-transition p-2 rounded-md"
          aria-label="Toggle sidebar"
          title="Toggle sidebar"
        >
          {isOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-8 px-4 space-y-8">
        {currentGroups.map((group, gIdx) => (
          <div key={gIdx} className="space-y-3">
            <h4 className={`text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 px-3 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}>
              {group.label}
            </h4>
            <ul className="space-y-1">
              {group.items.map((item, iIdx) => {
                const isActive = location.pathname.startsWith(item.path)
                return (
                  <li key={iIdx}>
                    <Link
                      to={item.path}
                      className={`
                        flex items-center gap-3 px-3 py-2.5 rounded-md font-bold text-sm transition-all relative overflow-hidden group ui-transition
                        ${isActive 
                          ? 'text-white bg-primary' 
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                        }
                      `}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      {isActive && (
                        <motion.div 
                          layoutId="active-nav-bg"
                          className="absolute inset-0 bg-primary rounded-md"
                          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        />
                      )}
                      
                      <div className="relative z-10 flex items-center gap-3">
                        <item.icon size={18} className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-primary transition-colors'} />
                        {isOpen && <span>{item.label}</span>}
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* User Section */}
      <div className="p-4 border-t border-slate-800" style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.02), transparent)' }}>
        <div className={`flex items-center gap-3 p-2 ${!isOpen && 'justify-center'}`}>
          <Link to={`/${user?.role?.toLowerCase() || 'customer'}/profile`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-primary shrink-0">
              <UserCircle size={24} />
            </div>
            {isOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white truncate">{user?.fullName}</p>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{user?.role}</p>
              </div>
            )}
          </Link>
          {isOpen && (
            <button 
              onClick={logout}
              className="p-2 text-slate-500 hover:text-red-400 transition-colors"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}

export default Sidebar


