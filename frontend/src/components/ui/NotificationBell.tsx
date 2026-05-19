import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const NotificationBell: React.FC = () => {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = async () => {
    try {
      const response = await api.get('/notifications/unread-count');
      setUnreadCount(response.data.count);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  const getLink = () => {
    switch(user?.role) {
      case 'Admin': return '/admin/notifications';
      case 'Staff': return '/staff/notifications';
      case 'Customer': return '/customer/notifications';
      default: return '#';
    }
  };

  return (
    <Link
      to={getLink()}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/80 text-muted-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
      title={`${unreadCount} unread notifications`}
      aria-label={`${unreadCount} unread notifications`}
    >
      <Bell className="w-5 h-5 transition-colors" />
      <AnimatePresence>
        {unreadCount > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-primary text-primary-foreground flex items-center justify-center border-2 border-background shadow-[0_0_0_4px_rgba(255,90,31,0.15)]"
          >
            <span className="text-[9px] font-black leading-none">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-primary animate-ping opacity-25" />
      )}
    </Link>
  );
};

export default NotificationBell;
