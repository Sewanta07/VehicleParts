import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  UserPlus, 
  Search, 
  Users, 
  FilePlus, 
  FileText, 
  BarChart3,
  LogOut,
  ChevronRight,
  Menu,
  Settings,
  Bell,
  Calendar,
  Package
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ui/ThemeToggle';
import AvatarCircle from './ui/AvatarCircle';
import { motion, AnimatePresence } from 'framer-motion';

const StaffLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const navSections = [
    {
      label: 'OVERVIEW',
      items: [
        { label: 'Dashboard', icon: LayoutDashboard, path: '/staff/dashboard' },
      ]
    },
    {
      label: 'CUSTOMERS',
      items: [
        { label: 'Register Customer', icon: UserPlus, path: '/staff/customers/new' },
        { label: 'Search Customers', icon: Search, path: '/staff/customers/search' },
        { label: 'All Customers', icon: Users, path: '/staff/customers' },
      ]
    },
    {
      label: 'SALES',
      items: [
        { label: 'New Invoice', icon: FilePlus, path: '/staff/sales-invoices/new' },
        { label: 'All Invoices', icon: FileText, path: '/staff/invoices' },
      ]
    },
    {
      label: 'SERVICES',
      items: [
        { label: 'Appointments', icon: Calendar, path: '/staff/appointments' },
        { label: 'Part Requests', icon: Package, path: '/staff/part-requests' },
      ]
    },
    {
      label: 'REPORTS',
      items: [
        { label: 'Customer Reports', icon: BarChart3, path: '/staff/reports' },
      ]
    }
  ];

  const Sidebar = () => (
    <div className="w-60 h-full flex flex-col bg-gradient-to-b from-[#0d0d0f] to-[#141418] border-r border-[#1f1f28]">
      {/* Logo */}
      <div className="h-20 flex items-center px-6 gap-3">
        <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center shadow-glow">
          <Settings className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-display font-bold text-white text-lg leading-tight tracking-tight uppercase">
            AUTOPARTS
          </h1>
          <p className="text-[9px] font-bold text-brand tracking-[0.15em] uppercase -mt-0.5">
            PRO SYSTEM
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navSections.map((section, idx) => (
          <div key={idx} className="space-y-1">
            <h3 className="px-3 text-[10px] font-bold text-text-dim tracking-widest uppercase">
              ── {section.label} ──
            </h3>
            {section.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `
                  flex items-center justify-between px-3 py-2 rounded-md transition-all duration-200 group
                  ${isActive 
                    ? 'bg-brand/10 text-white border-l-[3px] border-brand' 
                    : 'text-text-muted hover:text-white hover:translate-x-1'}
                `}
              >
                <div className="flex items-center gap-3">
                  <item.icon className="w-4 h-4 transition-colors" />
                  <span className="text-[13px] font-medium">{item.label}</span>
                </div>
              </NavLink>
            ))}
          </div>
        ))}
      </div>

      {/* Staff Info Card */}
      <div className="p-4 border-t border-[#1f1f28]">
        <div className="bg-surface-2/50 rounded-xl p-3 flex items-center gap-3">
          <AvatarCircle name={user?.fullName || 'Staff'} size="sm" className="bg-brand text-white" />
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-bold text-white truncate">{user?.fullName || 'Staff Member'}</p>
            <p className="text-[11px] text-text-muted">Staff Member</p>
          </div>
          <button 
            onClick={logout}
            className="p-1.5 rounded-md hover:bg-danger/10 text-text-muted hover:text-danger transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg">
      <aside className="hidden md:block fixed inset-y-0 left-0 z-40">
        <Sidebar />
      </aside>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden"
            />
            <motion.aside
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              className="fixed inset-y-0 left-0 z-50 md:hidden"
            >
              <Sidebar />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="md:ml-60 flex flex-col min-h-screen">
        <header className="h-[60px] bg-[#0d0d0f] border-b border-border sticky top-0 z-30 px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 -ml-2 text-text-muted hover:text-white md:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm font-medium">
              <span className="text-text-muted">Staff</span>
              <ChevronRight className="w-4 h-4 text-text-dim" />
              <span className="text-white capitalize">{window.location.pathname.split('/').pop()?.replace('-', ' ')}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <AvatarCircle name={user?.fullName || 'S'} size="sm" className="bg-brand text-white" />
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8 animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
};

export default StaffLayout;
