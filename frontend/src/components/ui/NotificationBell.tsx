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
    <Link to={getLink()} className="relative cursor-pointer group block" title={`${unreadCount} unread notifications`}>
      <Bell className="w-5 h-5 text-text-muted group-hover:text-white transition-colors" />
      <AnimatePresence>
        {unreadCount > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute -top-1 -right-1 w-4 h-4 bg-brand rounded-full flex items-center justify-center border-2 border-[#0d0d0f]"
          >
            <span className="text-[9px] font-bold text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand rounded-full animate-ping opacity-25" />
      )}
    </Link>
  );
};

export default NotificationBell;
