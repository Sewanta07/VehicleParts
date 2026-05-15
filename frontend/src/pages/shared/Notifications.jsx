import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Check, CheckCircle2, AlertCircle, Info, Clock, CheckAll } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import AdminLayout from '../../components/AdminLayout';
import StaffLayout from '../../components/StaffLayout';
import CustomerLayout from '../../components/CustomerLayout';
import api from '../../services/api';
import Card from '../../components/ui/Card';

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

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getIcon = (type) => {
    switch(type?.toLowerCase()) {
      case 'success': return <CheckCircle2 className="text-success" size={24} />;
      case 'warning': return <AlertCircle className="text-warning" size={24} />;
      case 'error': return <AlertCircle className="text-danger" size={24} />;
      default: return <Info className="text-primary" size={24} />;
    }
  };

  const getBg = (type) => {
    switch(type?.toLowerCase()) {
      case 'success': return 'bg-success/10 border-success/20';
      case 'warning': return 'bg-warning/10 border-warning/20';
      case 'error': return 'bg-danger/10 border-danger/20';
      default: return 'bg-primary/10 border-primary/20';
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
            <p className="text-sm text-muted-foreground mt-1">
              You have {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}.
            </p>
          </div>
          {unreadCount > 0 && (
            <button 
              onClick={markAllAsRead}
              className="flex items-center gap-2 bg-muted hover:bg-card border border-border px-4 py-2 rounded-lg text-sm font-bold transition-colors"
            >
              <CheckAll size={16} /> Mark all as read
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Clock className="animate-spin text-primary" size={32} />
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-20 bg-muted rounded-2xl border border-dashed border-border">
            <div className="w-16 h-16 bg-card rounded-full flex items-center justify-center mx-auto mb-4">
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
                  className={`flex gap-4 p-4 rounded-xl border ${n.isRead ? 'bg-card border-border opacity-70' : `${getBg(n.type)}`}`}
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
                        className="w-8 h-8 rounded-full flex items-center justify-center bg-background border border-border text-muted-foreground hover:text-primary hover:border-primary transition-all shadow-sm"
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
