import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Car, Calendar, Package, Star, Wallet, ChevronRight, Edit3, 
  ArrowUpRight, TrendingUp, Settings, Bell, MapPin, Clock, ShieldCheck
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import CustomerLayout from '../../components/CustomerLayout';
import { getMyAppointmentsHistory, getMyHistory, getMyProfile } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import AvatarCircle from '../../components/ui/AvatarCircle';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({ customer: null, invoices: [], appointments: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [profileRes, invoiceRes, appointmentRes] = await Promise.all([
          getMyProfile(),
          getMyHistory(),
          getMyAppointmentsHistory()
        ]);

        setData({
          customer: profileRes.data || null,
          invoices: Array.isArray(invoiceRes.data) ? invoiceRes.data : [],
          appointments: Array.isArray(appointmentRes.data) ? appointmentRes.data : []
        });
      } catch {
        setData({ customer: null, invoices: [], appointments: [] });
        setError('Failed to load dashboard data. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const totalSpent = useMemo(
    () => (data.invoices || []).reduce((sum, inv) => sum + (inv.finalAmount || 0), 0),
    [data.invoices]
  );

  const vehicle = data.customer?.vehicles?.[0];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <CustomerLayout>
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-8 max-w-6xl mx-auto"
      >
        {/* Header / VIP Card */}
        <motion.div variants={item}>
          <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Star size={120} />
            </div>
            <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
              <AvatarCircle name={data.customer?.fullName || user?.fullName} size="xl" className="bg-surface-2 text-white border-2 border-border" />
              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-col sm:flex-row items-center gap-3 mb-2">
                  <h2 className="text-2xl font-display font-bold text-white tracking-tight">{data.customer?.fullName || user?.fullName}</h2>
                  <Badge variant="success" className="gap-1">
                    <ShieldCheck size={12} /> VIP Member
                  </Badge>
                </div>
                <div className="flex flex-wrap justify-center md:justify-start gap-x-4 gap-y-2 text-sm text-text-muted">
                  <span className="flex items-center gap-1.5"><Bell size={14} className="text-brand" /> {data.customer?.email}</span>
                  {data.customer?.phone && <span className="flex items-center gap-1.5"><MapPin size={14} className="text-brand" /> {data.customer.phone}</span>}
                </div>
              </div>
              <button 
                onClick={() => navigate('/customer/profile')}
                className="vps-button-secondary flex items-center gap-2"
              >
                <Edit3 size={16} /> Edit Profile
              </button>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info Column */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Vehicle Section */}
            <motion.div variants={item}>
              <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-white">My Car</h3>
                    <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-0.5">Primary vehicle details</p>
                  </div>
                  <button className="text-xs font-bold text-brand hover:underline flex items-center gap-1">
                    <Settings size={14} /> Manage
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Vehicle Info */}
                  <div className="p-4 rounded-xl bg-surface-2 border border-border group hover:border-brand/30 transition-colors">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 rounded-lg bg-brand/10 text-brand group-hover:scale-110 transition-transform">
                        <Car size={24} />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Model & Make</p>
                        <h4 className="text-sm font-bold text-white leading-tight mt-0.5">
                          {vehicle ? `${vehicle.make} ${vehicle.model}` : 'Not Registered'}
                        </h4>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-text-muted font-medium">Plate Number</span>
                        <span className="font-mono font-bold text-white">{vehicle?.vehicleNumber || '—'}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-text-muted font-medium">Model Year</span>
                        <span className="font-mono font-bold text-white">{vehicle?.year || '—'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Service Status */}
                  <div className="p-4 rounded-xl bg-surface-2 border border-border group hover:border-success/30 transition-colors">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 rounded-lg bg-success/10 text-success group-hover:scale-110 transition-transform">
                        <Clock size={24} />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Service Status</p>
                        <h4 className="text-sm font-bold text-white leading-tight mt-0.5">
                          {data.appointments[0] ? 'Scheduled' : 'Optimal'}
                        </h4>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-text-muted font-medium">Last Service</span>
                        <span className="font-bold text-white">
                          {data.appointments[0]?.appointmentDate 
                            ? new Date(data.appointments[0].appointmentDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) 
                            : 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-text-muted font-medium">Next Recommended</span>
                        <span className="font-bold text-success">Flexible</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Purchases List */}
            <motion.div variants={item}>
              <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-white">Recent Purchases</h3>
                    <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-0.5">Latest parts and services</p>
                  </div>
                  <Link to="/customer/purchase-history" className="text-xs font-bold text-brand hover:underline flex items-center gap-1">
                    See All <ArrowUpRight size={14}/>
                  </Link>
                </div>

                <div className="space-y-3">
                  {(data.invoices || []).slice(0, 3).map((p, i) => (
                    <div 
                      key={i} 
                      className="flex items-center gap-4 p-4 rounded-xl bg-surface-2 border border-border hover:border-brand/30 transition-all group"
                    >
                      <div className="w-12 h-12 rounded-lg bg-brand/10 flex items-center justify-center text-brand shrink-0">
                        <Package size={24} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-mono font-bold text-brand uppercase tracking-widest mb-1">INV-{(p.id || p.invoiceId)}</p>
                        <p className="text-sm font-bold text-white truncate">
                          {(p.items || []).map((item) => item.part?.name || item.partName || 'Part').join(', ')}
                        </p>
                        <p className="text-xs text-text-muted mt-0.5">
                          {new Date(p.date || p.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-base font-mono font-bold text-white">Rs {Number(p.finalAmount || 0).toLocaleString()}</p>
                        <Badge variant="success" size="sm" className="mt-1">Completed</Badge>
                      </div>
                      <ChevronRight size={18} className="text-text-muted group-hover:text-brand transition-colors shrink-0" />
                    </div>
                  ))}
                  {(!data.invoices || data.invoices.length === 0) && (
                    <div className="text-center py-12">
                      <div className="w-12 h-12 bg-surface-2 rounded-full flex items-center justify-center mx-auto mb-3 text-text-muted">
                        <Package size={20} />
                      </div>
                      <p className="text-sm font-bold text-text-muted">No purchase records found.</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Sidebar Column */}
          <div className="space-y-8">
            
            {/* Wallet / Spend Card */}
            <motion.div variants={item}>
              <div className="bg-gradient-to-br from-surface to-surface-2 border border-border rounded-2xl p-6 shadow-sm relative overflow-hidden">
                <div className="absolute -bottom-4 -right-4 text-white/5">
                  <TrendingUp size={120} />
                </div>
                <div className="relative z-10">
                  <div className="w-12 h-12 rounded-lg bg-success/10 flex items-center justify-center text-success mb-6">
                    <Wallet size={24} />
                  </div>
                  <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">Total Lifetime Spend</h3>
                  <p className="text-3xl font-mono font-black text-white">Rs {totalSpent.toLocaleString()}</p>
                  <p className="text-xs font-medium text-text-muted mt-2">Across {data.invoices.length} invoices</p>
                </div>
              </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div variants={item}>
              <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-white">Quick Actions</h3>
                  <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-0.5">Shortcuts</p>
                </div>
                
                <div className="space-y-3">
                  <button 
                    onClick={() => navigate('/customer/appointments')}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-surface-2 hover:bg-brand/5 border border-transparent hover:border-brand/30 text-text-muted hover:text-white transition-all group"
                  >
                    <span className="flex items-center gap-3 text-sm font-bold"><Calendar size={18} className="text-brand" /> Book Service</span>
                    <ChevronRight size={16} className="group-hover:text-brand group-hover:translate-x-1 transition-all" />
                  </button>
                  <button 
                    onClick={() => navigate('/customer/part-requests')}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-surface-2 hover:bg-brand/5 border border-transparent hover:border-brand/30 text-text-muted hover:text-white transition-all group"
                  >
                    <span className="flex items-center gap-3 text-sm font-bold"><Package size={18} className="text-brand" /> Request Part</span>
                    <ChevronRight size={16} className="group-hover:text-brand group-hover:translate-x-1 transition-all" />
                  </button>
                  <button 
                    onClick={() => navigate('/customer/reviews')}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-surface-2 hover:bg-brand/5 border border-transparent hover:border-brand/30 text-text-muted hover:text-white transition-all group"
                  >
                    <span className="flex items-center gap-3 text-sm font-bold"><Star size={18} className="text-brand" /> Write Review</span>
                    <ChevronRight size={16} className="group-hover:text-brand group-hover:translate-x-1 transition-all" />
                  </button>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </motion.div>
    </CustomerLayout>
  );
}
