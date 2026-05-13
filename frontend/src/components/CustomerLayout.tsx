import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Settings,
  Bell,
  Menu,
  X,
  User,
  History,
  Calendar,
  MessageSquare,
  Activity,
  Star,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ui/ThemeToggle';
import AvatarCircle from './ui/AvatarCircle';
import { motion, AnimatePresence } from 'framer-motion';

const CustomerLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const navItems = [
    { label: 'Home', path: '/customer/dashboard' },
    { label: 'Profile', path: '/customer/profile' },
    { label: 'Appointments', path: '/customer/appointments' },
    { label: 'Part Requests', path: '/customer/part-requests' },
    { label: 'Reviews', path: '/customer/reviews' },
    { label: 'History', path: '/customer/history' },
    { label: 'AI Health', path: '/customer/predictions', icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-bg">
      {/* Top Navbar */}
      <nav className="h-16 bg-[#0d0d0f] border-b border-border sticky top-0 z-50 px-6">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center shadow-glow">
              <Settings className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-display font-bold text-white text-lg leading-tight tracking-tight uppercase">
                AUTOPARTS
              </h1>
              <p className="text-[9px] font-bold text-brand tracking-[0.15em] uppercase -mt-0.5">
                PRO SYSTEM
              </p>
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-8">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `
                  text-sm font-medium transition-colors
                  ${isActive ? 'text-brand' : 'text-text-muted hover:text-white'}
                `}
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="hidden sm:flex items-center gap-3 pl-4 border-l border-border">
              <AvatarCircle name={user?.fullName || 'C'} size="sm" className="bg-brand text-white" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white leading-none">{user?.fullName?.split(' ')[0]}</span>
                <button onClick={logout} className="text-[10px] text-text-dim hover:text-danger text-left">Logout</button>
              </div>
            </div>
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-text-muted hover:text-white"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-[60] bg-[#0d0d0f] p-6 flex flex-col"
          >
            <div className="flex items-center justify-between mb-12">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center">
                  <Settings className="w-5 h-5 text-white" />
                </div>
                <h1 className="font-display font-bold text-white text-lg uppercase">AUTOPARTS</h1>
              </div>
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-text-muted">
                <X className="w-8 h-8" />
              </button>
            </div>

            <div className="space-y-6">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block text-2xl font-display font-bold text-text-muted hover:text-brand transition-colors"
                >
                  {item.label}
                </NavLink>
              ))}
              <button 
                onClick={logout}
                className="w-full mt-8 vps-button-primary bg-danger flex items-center justify-center gap-2"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <main className="max-w-7xl mx-auto p-6 md:p-8 animate-fade-in">
        {children}
      </main>
    </div>
  );
};

export default CustomerLayout;
