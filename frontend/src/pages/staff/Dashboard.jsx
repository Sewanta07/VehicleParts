import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  UserPlus, FileText, Search, History, TrendingUp, Clock, 
  ArrowRight, Car, ChevronRight, MoreHorizontal 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import StaffLayout from '../../components/StaffLayout';
import { getCustomers, getInvoices } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import AvatarCircle from '../../components/ui/AvatarCircle';

export default function StaffDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recentCustomers, setRecentCustomers] = useState([]);
  const [todaySales, setTodaySales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [customersRes, invoicesRes] = await Promise.all([getCustomers(), getInvoices()]);
        const customers = customersRes.data || [];
        const invoices = invoicesRes.data || [];
        
        setRecentCustomers(customers.slice(0, 5).map((c) => ({
          name: c.fullName,
          phone: c.phone,
          vehicle: c.vehicles?.[0] ? `${c.vehicles[0].make} ${c.vehicles[0].model}` : 'No vehicle registered',
          date: new Date(c.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
          initials: c.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        })));
        
        setTodaySales(invoices.slice(0, 5));
      } catch {
        setRecentCustomers([]);
        setTodaySales([]);
        setError('Failed to load data. Please check your connection.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const quickActions = [
    { 
      label: 'Register Customer', 
      desc: 'Add a new client', 
      path: '/staff/customers/new', 
      icon: UserPlus,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10'
    },
    { 
      label: 'Create Invoice', 
      desc: 'Process sales', 
      path: '/staff/sales-invoices/new', 
      icon: FileText,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10'
    },
    { 
      label: 'Search Records', 
      desc: 'Find profiles', 
      path: '/staff/customers/search', 
      icon: Search,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10'
    },
    { 
      label: 'Past Invoices', 
      desc: 'View history', 
      path: '/staff/invoices', 
      icon: History,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10'
    }
  ];

  return (
    <StaffLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Overview</h1>
          <p className="text-text-muted mt-1">Welcome back, {user?.fullName || 'Staff'}. Here are your priority tasks for today.</p>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action, i) => (
            <motion.div 
              key={i}
              whileHover={{ y: -4 }}
              onClick={() => navigate(action.path)}
              className="cursor-pointer group"
            >
              <Card className="h-full border-transparent hover:border-brand/30 transition-all bg-surface-2 p-6 flex flex-col items-start shadow-sm">
                <div className={`w-12 h-12 rounded-xl ${action.bg} ${action.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <action.icon size={24} />
                </div>
                <h3 className="text-base font-bold text-white leading-tight mb-1">{action.label}</h3>
                <p className="text-xs text-text-muted mb-4 line-clamp-1">{action.desc}</p>
                <div className="mt-auto flex items-center gap-1 text-brand text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                  Get Started <ArrowRight size={14} />
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Customers */}
          <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Recent Customers</h3>
                <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-0.5">Newly Onboarded</p>
              </div>
              <button onClick={() => navigate('/staff/search')} className="text-xs font-bold text-brand hover:underline">
                View All
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto pr-2">
              {recentCustomers.length > 0 ? (
                recentCustomers.map((customer, i) => (
                  <div 
                    key={i} 
                    onClick={() => navigate('/staff/search')}
                    className="flex items-center gap-4 p-3 rounded-xl bg-surface-2 hover:bg-surface border border-transparent hover:border-border transition-colors group cursor-pointer"
                  >
                    <AvatarCircle name={customer.name} size="sm" className="bg-brand text-white" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white truncate">{customer.name}</p>
                      <div className="flex items-center gap-2 text-[10px] text-text-muted font-medium mt-0.5">
                        <Car size={10} className="text-brand shrink-0" />
                        <span className="truncate">{customer.vehicle}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-white">{customer.date}</p>
                      <p className="text-[10px] font-mono text-text-muted">{customer.phone}</p>
                    </div>
                    <ChevronRight size={16} className="text-text-muted group-hover:text-brand transition-colors shrink-0" />
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center py-8">
                  <div className="w-12 h-12 bg-surface-2 rounded-full flex items-center justify-center text-text-muted mb-3">
                    <UserPlus size={20} />
                  </div>
                  <p className="text-sm font-bold text-white">No recent customers.</p>
                </div>
              )}
            </div>
          </div>

          {/* Today's Sales Activity */}
          <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Today's Activity</h3>
                <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-0.5">Recent Sales</p>
              </div>
              <Badge variant="success">{todaySales.length} Invoices</Badge>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto pr-2">
              {todaySales.length > 0 ? (
                todaySales.map((sale, i) => (
                  <div 
                    key={i} 
                    className="relative pl-5 border-l-2 border-surface-2 last:border-transparent pb-4 last:pb-0"
                  >
                    <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-surface border-[3px] border-brand" />
                    <div className="bg-surface-2 p-4 rounded-xl hover:shadow-lg transition-shadow">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="text-[10px] font-bold text-brand uppercase tracking-widest">Sale Processed</p>
                          <h4 className="text-sm font-bold text-white leading-tight mt-0.5">
                            #{sale.id} - {sale.customer?.fullName || 'Guest'}
                          </h4>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-mono font-bold text-white">Rs {Number(sale.finalAmount || 0).toLocaleString()}</p>
                          <div className="flex items-center justify-end gap-1 text-[10px] text-text-muted mt-0.5">
                            <Clock size={10} /> {new Date(sale.date || sale.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <Badge variant={sale.isPaid ? 'success' : 'warning'} size="sm">
                          {sale.isPaid ? 'Paid' : 'Pending'}
                        </Badge>
                        <button 
                          onClick={() => navigate(`/staff/invoice/${sale.id}`)}
                          className="text-xs font-bold text-text-muted hover:text-white transition-colors"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center py-8">
                  <div className="w-12 h-12 bg-surface-2 rounded-full flex items-center justify-center text-text-muted mb-3">
                    <TrendingUp size={20} />
                  </div>
                  <p className="text-sm font-bold text-white">No transactions yet today.</p>
                  <button 
                    onClick={() => navigate('/staff/create-invoice')}
                    className="mt-3 text-xs font-bold text-brand hover:underline"
                  >
                    Create First Invoice
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </StaffLayout>
  );
}
