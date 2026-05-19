import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import Sidebar from './Sidebar';
import AvatarCircle from './ui/AvatarCircle';
import NotificationBell from './ui/NotificationBell';

const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar - Desktop */}
      <div className="hidden lg:block h-full">
        <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        
        {/* Sticky Topbar */}
        <header className="sticky top-0 z-30 h-20 bg-background/80 backdrop-blur-md border-b border-border flex items-center justify-between px-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-md text-muted-foreground hover:bg-muted transition-all"
            >
              <Menu size={22} />
            </button>
            
            <div className="hidden md:flex flex-1" />
          </div>

          <div className="flex items-center gap-5">
            {/* System Status */}
            <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 bg-success/10 border border-success/20 rounded-full">
              <div className="w-1.5 h-1.5 bg-success rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-success uppercase tracking-widest">System Optimal</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="p-2.5 rounded-md hover:bg-muted transition-all">
                <NotificationBell />
              </div>
            </div>

            <div className="w-[1px] h-8 bg-border mx-1" />

            <div className="flex items-center gap-3 p-1 pr-3 rounded-full">
              <div className="relative">
                <AvatarCircle name={user?.fullName || 'Admin'} size="sm" className="ring-2 ring-primary/20 transition-all" />
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-success border-2 border-background rounded-full" />
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold leading-none truncate max-w-[120px]">{user?.fullName || 'Administrator'}</p>
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">{user?.role || 'Admin'}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar relative">
          {/* Subtle Background Accent */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {children}
          </motion.div>
        </div>

        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileMenuOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
              />
              <motion.div 
                initial={{ x: -300 }}
                animate={{ x: 0 }}
                exit={{ x: -300 }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed inset-y-0 left-0 z-50 lg:hidden"
              >
                <div className="relative">
                  <button 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="absolute top-6 right-[-50px] w-10 h-10 bg-white dark:bg-card text-foreground rounded-full flex items-center justify-center shadow-lg lg:hidden"
                  >
                    <X size={20} />
                  </button>
                  <Sidebar isOpen={true} setIsOpen={() => {}} />
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default AdminLayout;

