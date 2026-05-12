import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Settings2, 
  Home, 
  User, 
  Calendar, 
  Search, 
  Star, 
  History, 
  Cpu, 
  LogOut,
  Menu,
  X,
  ChevronDown,
  Bell
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ui/ThemeToggle'
import AvatarCircle from './ui/AvatarCircle'

interface NavLink {
  label: string
  icon: any
  path: string
}

const CustomerLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navLinks = [
    { label: 'Dashboard', icon: Home, path: '/customer/dashboard' },
    { label: 'Purchase History', icon: History, path: '/customer/history' },
    { label: 'Appointments', icon: Calendar, path: '/customer/appointments' },
    { label: 'Part Requests', icon: Search, path: '/customer/part-requests' },
    { label: 'My Reviews', icon: Star, path: '/customer/reviews' },
    { label: 'AI Predictions', icon: Cpu, path: '/customer/predictions' },
  ] as NavLink[]

  const initials = user?.fullName?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'CU'

  return (
    <div className="min-h-screen bg-bg transition-colors duration-200 flex flex-col">
      {/* Top Navbar */}
      <header className="h-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50 px-4 sm:px-8 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-8">
          <Link to="/customer/dashboard" className="flex items-center gap-2">
            <div className="p-1.5 bg-orange-500 rounded-lg shadow-lg shadow-orange-500/20">
              <Settings2 size={20} className="text-white" />
            </div>
            <span className="font-display font-black text-xl tracking-tight text-slate-900 dark:text-white">Vehicle<span className="text-orange-500">Parts</span></span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                    isActive 
                      ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5'
                  }`}
                >
                  <link.icon size={16} />
                  {link.label}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          
          <div className="relative group">
            <button className="flex items-center gap-3 pl-3 py-1.5 rounded-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-orange-500/30 transition-all">
              <AvatarCircle name={user?.fullName || 'CU'} size="sm" />
              <span className="hidden md:block text-sm font-bold pr-1 text-slate-900 dark:text-white">{user?.fullName?.split(' ')[0]}</span>
              <ChevronDown size={14} className="text-slate-400 dark:text-white/40 mr-2" />
            </button>
            
            {/* Simple Dropdown Logic would go here, for now using direct buttons or a portal */}
            <div className="absolute right-0 mt-2 w-48 bg-surface border border-border rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 overflow-hidden">
              <Link to="/customer/profile" className="flex items-center gap-2 px-4 py-3 text-sm text-text hover:bg-surface-2">
                <User size={16} /> My Profile
              </Link>
              <button onClick={logout} className="w-full flex items-center gap-2 px-4 py-3 text-sm text-danger hover:bg-danger/5">
                <LogOut size={16} /> Logout
              </button>
            </div>
          </div>

          <button 
            onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 text-slate-500 dark:text-white/60 hover:text-slate-900 dark:hover:text-white"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="lg:hidden fixed inset-0 top-20 bg-white dark:bg-[#0f172a] z-40 p-6 flex flex-col gap-2"
          >
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-4 px-6 py-4 rounded-xl text-slate-500 dark:text-white/60 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5 font-medium transition-all"
              >
                <link.icon size={20} />
                {link.label}
              </Link>
            ))}
            <div className="mt-auto pt-6 border-t border-white/10 flex justify-between items-center">
              <ThemeToggle />
              <button onClick={logout} className="flex items-center gap-2 text-danger font-bold">
                <LogOut size={20} /> Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 p-4 sm:p-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="max-w-7xl mx-auto"
        >
          {children}
        </motion.div>
      </main>
    </div>
  )
}

export default CustomerLayout
