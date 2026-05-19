import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Check, CheckCircle2, AlertCircle, Info, Clock, CheckCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import AdminLayout from '../../components/AdminLayout';
import StaffLayout from '../../components/StaffLayout';
import CustomerLayout from '../../components/CustomerLayout';
import api from '../../services/api';

export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const Layout = user?.role === 'Admin' ? AdminLayout : user?.role === 'Staff' ? StaffLayout : CustomerLayout;
  const themeColor = user?.role === 'Admin' ? '#FF5A1F' : user?.role === 'Staff' ? '#3B82F6' : '#10B981';

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getIcon = (type) => {
    switch(type?.toLowerCase()) {
      case 'success': return <CheckCircle2 className="text-emerald-500" size={24} />;
      case 'warning': return <AlertCircle className="text-amber-500" size={24} />;
      case 'error': return <AlertCircle className="text-red-500" size={24} />;
      default: return <Info style={{ color: themeColor }} size={24} />;
    }
  };

  const getBgStyle = (type, isRead) => {
    if (isRead) return {};
    switch(type?.toLowerCase()) {
      case 'success': return { background: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.2)' };
      case 'warning': return { background: 'rgba(245, 158, 11, 0.1)', borderColor: 'rgba(245, 158, 11, 0.2)' };
      case 'error': return { background: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.2)' };
      default: return { background: `${themeColor}15`, borderColor: `${themeColor}30` };
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6 mt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground tracking-tight">Notifications</h1>
            <p className="text-muted-foreground mt-1">
              You have {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}.
            </p>
          </div>
          {unreadCount > 0 && (
            <button 
              onClick={markAllAsRead}
              className="flex items-center gap-2 bg-card hover:bg-muted border border-border px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-sm"
            >
              <CheckCheck size={16} style={{ color: themeColor }} /> Mark all as read
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Clock className="animate-spin" size={32} style={{ color: themeColor }} />
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border shadow-sm">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell className="text-muted-foreground" size={24} />
            </div>
            <h3 className="text-lg font-bold text-foreground">All caught up!</h3>
            <p className="text-muted-foreground mt-1">No new notifications right now.</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {notifications.map(n => (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`flex gap-4 p-5 rounded-2xl border transition-all ${n.isRead ? 'bg-card border-border opacity-60 hover:opacity-100' : 'shadow-sm'}`}
                  style={getBgStyle(n.type, n.isRead)}
                >
                  <div className="shrink-0 mt-1">
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${n.isRead ? 'text-muted-foreground' : 'text-foreground font-bold'}`}>
                      {n.message}
                    </p>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-2">
                      {new Date(n.createdAt).toLocaleString(undefined, {
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </div>
                  {!n.isRead && (
                    <div className="shrink-0">
                      <button 
                        onClick={() => markAsRead(n.id)}
                        className="w-8 h-8 rounded-full flex items-center justify-center bg-card border border-border text-muted-foreground hover:bg-muted transition-all shadow-sm"
                        style={{ color: themeColor, borderColor: themeColor }}
                        title="Mark as read"
                      >
                        <Check size={14} />
                      </button>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </Layout>
  );
}
