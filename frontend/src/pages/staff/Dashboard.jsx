import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  UserPlus, FileText, Search, History, TrendingUp, Clock, 
  ArrowRight, Car, ChevronRight, MoreHorizontal, Calendar, Users,
  ClipboardList, Settings, ShieldCheck, Zap
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import StaffLayout from '../../components/StaffLayout';
import { getCustomers, getInvoices, getAllAppointments } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import AvatarCircle from '../../components/ui/AvatarCircle';
import StatCard from '../../components/ui/StatCard';

export default function StaffDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recentCustomers, setRecentCustomers] = useState([]);
  const [todaySales, setTodaySales] = useState([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [customersRes, invoicesRes, apptsRes] = await Promise.all([
          getCustomers(), 
          getInvoices(),
          getAllAppointments()
        ]);
        const customers = customersRes.data || [];
        const invoices = invoicesRes.data || [];
        const appts = apptsRes.data || [];
        
        setRecentCustomers(customers.slice(0, 5).map((c) => ({
          name: c.fullName,
          phone: c.phone,
          vehicle: c.vehicles?.[0] ? `${c.vehicles[0].make} ${c.vehicles[0].model}` : 'No vehicle registered',
          date: new Date(c.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
          initials: c.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        })));
        
        setTodaySales(invoices.slice(0, 5));
        setUpcomingAppointments(appts.filter(a => a.status === 'Pending' || a.status === 'Approved').slice(0, 5));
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
      desc: 'Add a new client to the system', 
      path: '/staff/customers/new', 
      icon: UserPlus,
      color: 'primary'
    },
    { 
      label: 'Create Invoice', 
      desc: 'Process new sales transactions', 
      path: '/staff/sales-invoices/new', 
      icon: FileText,
      color: 'success'
    },
    { 
      label: 'Search Records', 
      desc: 'Access global customer data', 
      path: '/staff/customers/search', 
      icon: Search,
      color: 'info'
    },
    { 
      label: 'Manage Bookings', 
      desc: 'Oversee service appointments', 
      path: '/staff/appointments', 
      icon: Calendar,
      color: 'primary'
    }
  ];

  return (
    <StaffLayout>
      <div className="space-y-8 pb-10">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">Operations Center</h1>
            <p className="text-muted-foreground font-medium flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-500" />
              Authenticated as <span className="text-foreground font-bold">{user?.fullName || 'Staff Member'}</span>
            </p>
          </div>
          <div className="flex items-center gap-3 bg-muted/30 px-4 py-2 rounded-full border border-border">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">Terminal Online</span>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="Today's Ops" 
            value={todaySales.length} 
            icon={Zap} 
            color="primary"
            description="Active transactions in this cycle."
          />
          <StatCard 
            title="Active Queue" 
            value={upcomingAppointments.length} 
            icon={Clock} 
            color="info"
            description="Pending service validations."
          />
          <StatCard 
            title="New Operatives" 
            value={recentCustomers.length} 
            icon={Users} 
            color="success"
            description="Recent registrations processed."
          />
          <StatCard 
            title="Performance" 
            value={98} 
            suffix="%" 
            icon={TrendingUp} 
            color="primary"
            description="System throughput efficiency."
          />
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action, i) => (
            <motion.button
              key={i}
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(action.path)}
              className="group text-left p-6 bg-card border border-border rounded-radius-lg hover:border-primary/50 transition-all shadow-sm hover:shadow-elevated relative overflow-hidden"
            >
              <div className={`absolute top-0 right-0 w-24 h-24 bg-${action.color}/5 rounded-full blur-2xl -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-500`} />
              <div className={`p-3 rounded-radius-md mb-4 bg-${action.color}/10 text-${action.color} w-fit relative z-10 transition-transform group-hover:scale-110`}>
                <action.icon size={24} />
              </div>
              <div className="relative z-10">
                <h3 className="font-bold text-foreground text-lg mb-1 group-hover:text-primary transition-colors">{action.label}</h3>
                <p className="text-xs text-muted-foreground font-medium leading-relaxed">{action.desc}</p>
              </div>
              <div className="mt-4 flex items-center text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground group-hover:text-primary transition-all">
                Execute Protocol <ArrowRight size={12} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upcoming Bookings */}
          <Card className="lg:col-span-2 p-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold">Upcoming Service Queue</h3>
                <p className="text-xs text-muted-foreground font-medium">Prioritized bookings for the current interval</p>
              </div>
              <Link to="/staff/appointments" className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline">Full Schedule</Link>
            </div>
            
            <div className="space-y-4">
              {upcomingAppointments.length > 0 ? upcomingAppointments.map((appt, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-muted/30 rounded-radius-md border border-border/50 hover:border-primary/30 transition-all group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-radius-md bg-card border border-border flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                      <Car size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-foreground">{appt.customer?.fullName || 'Unknown'}</p>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">{appt.serviceType}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right hidden sm:block">
                      <div className="flex items-center gap-1.5 text-muted-foreground justify-end mb-1">
                        <Calendar size={12} />
                        <span className="text-xs font-bold">{new Date(appt.appointmentDate).toLocaleDateString()}</span>
                      </div>
                      <Badge variant={appt.status === 'Approved' ? 'success' : 'warning'}>
                        {appt.status}
                      </Badge>
                    </div>
                    <button className="p-2 rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-primary">
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
              )) : (
                <div className="py-12 text-center text-muted-foreground font-medium bg-muted/10 rounded-radius-md border border-dashed border-border">
                  No pending service validations detected.
                </div>
              )}
            </div>
          </Card>

          {/* Recent Customers */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-bold">Recent Operatives</h3>
              <Link to="/staff/customers" className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline">Database</Link>
            </div>
            <div className="space-y-6">
              {recentCustomers.map((customer, i) => (
                <div key={i} className="flex items-center gap-4 group cursor-pointer">
                  <AvatarCircle name={customer.name} size="sm" className="ring-2 ring-primary/10 group-hover:ring-primary/40 transition-all shadow-sm" />
                  <div className="flex-1 min-w-0 border-b border-border/50 pb-4 group-last:border-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-bold text-foreground text-sm truncate group-hover:text-primary transition-colors">{customer.name}</p>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">{customer.date}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider truncate flex items-center gap-1">
                      <Car size={10} className="text-primary" /> {customer.vehicle}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-6 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-all border border-dashed border-border rounded-radius-md hover:border-primary/50">
              Access Communication Hub
            </button>
          </Card>
        </div>
      </div>
    </StaffLayout>
  );
}

