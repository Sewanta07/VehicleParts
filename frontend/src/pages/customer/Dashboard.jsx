import React, { useEffect, useMemo, useState } from 'react';
import { 
  Car, Wallet, ChevronRight, Settings, Star, History, Calendar, 
  ArrowUpRight, Package, ShieldCheck, Gauge, Zap
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import CustomerLayout from '../../components/CustomerLayout';
import { getMyAppointmentsHistory, getMyHistory, getMyProfile } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import AvatarCircle from '../../components/ui/AvatarCircle';
import Card from '../../components/ui/Card';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import { motion } from 'framer-motion';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({ customer: null, invoices: [], appointments: [], vehicles: [] });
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
          invoices: invoiceRes.data?.invoices || [],
          appointments: invoiceRes.data?.appointments || [],
          vehicles: invoiceRes.data?.vehicles || []
        });
      } catch {
        setData({ customer: null, invoices: [], appointments: [], vehicles: [] });
        setError('Failed to synchronize terminal data.');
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

  const vehicle = data.customer?.vehicles?.[0] || data.vehicles?.[0];

  if (loading) return <CustomerLayout><div className="p-20 text-center text-muted-foreground font-bold tracking-widest uppercase animate-pulse">Initializing Terminal...</div></CustomerLayout>;

  return (
    <CustomerLayout>
      <div className="space-y-8 pb-10">
        
        {/* Profile Header */}
        <div className="relative overflow-hidden rounded-radius-lg border border-border bg-card/50 backdrop-blur-md p-8 shadow-elevated group">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] -mr-40 -mt-40 group-hover:bg-primary/10 transition-colors duration-700" />
          
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-6">
              <div className="relative">
                <AvatarCircle name={data.customer?.fullName || user?.fullName} size="lg" className="ring-4 ring-primary/10 shadow-2xl" />
                <div className="absolute bottom-1 right-1 w-5 h-5 bg-success border-4 border-card rounded-full" />
              </div>
              <div className="text-center md:text-left">
                <h2 className="text-3xl font-bold tracking-tight mb-1">{data.customer?.fullName || user?.fullName}</h2>
                <p className="text-muted-foreground font-medium flex items-center gap-2 justify-center md:justify-start">
                  <ShieldCheck size={16} className="text-primary" />
                  Premium Access Operative
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => navigate('/customer/profile')}
                className="vps-button-secondary px-6"
              >
                Configure Profile
              </button>
              <button 
                onClick={() => navigate('/customer/appointments')}
                className="vps-button-primary px-6"
              >
                Initiate Service
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="Total Investment" 
            value={totalSpent} 
            prefix="Rs " 
            icon={Wallet} 
            color="success"
            description="Lifetime expenditure across all service cycles."
          />
          <StatCard 
            title="Active Services" 
            value={data.appointments.filter(a => a.status !== 'Completed').length} 
            icon={Calendar} 
            color="primary"
            description="Ongoing maintenance and repairs."
          />
          <StatCard 
            title="Garage Units" 
            value={data.vehicles.length || (vehicle ? 1 : 0)} 
            icon={Car} 
            color="info"
            description="Registered automotive assets."
          />
          <StatCard 
            title="Reward Points" 
            value={Math.floor(totalSpent / 100)} 
            icon={Star} 
            color="primary"
            description="Accumulated loyalty credits."
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            
            {/* Primary Vehicle Asset */}
            <Card className="p-8 relative overflow-hidden group">
              <div className="absolute bottom-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Car size={180} strokeWidth={1} />
              </div>
              
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-bold tracking-tight">Primary Garage Asset</h3>
                  <p className="text-sm text-muted-foreground font-medium">Core technical specifications</p>
                </div>
                {vehicle && (
                  <div className="px-4 py-2 bg-primary/10 rounded-full flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest">
                    <Zap size={14} /> Peak Performance
                  </div>
                )}
              </div>

              {vehicle ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-muted/30 p-5 rounded-radius-md border border-border/50">
                    <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-2">Technical Model</p>
                    <p className="text-lg font-bold text-foreground">{vehicle.make} {vehicle.model}</p>
                  </div>
                  <div className="bg-muted/30 p-5 rounded-radius-md border border-border/50">
                    <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-2">Identification</p>
                    <p className="text-lg font-bold text-foreground font-mono">{vehicle.vehicleNumber}</p>
                  </div>
                  <div className="bg-muted/30 p-5 rounded-radius-md border border-border/50">
                    <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-2">Status</p>
                    <div className="flex items-center gap-2 text-success font-bold text-lg">
                      <Gauge size={20} /> Optimized
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center bg-muted/10 rounded-radius-md border border-dashed border-border">
                  <p className="text-muted-foreground font-medium">No automotive assets detected in garage.</p>
                  <button className="mt-4 text-primary font-bold text-sm hover:underline">Register New Vehicle</button>
                </div>
              )}
            </Card>

            {/* Purchase Ledger */}
            <Card className="p-8">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-2xl font-bold tracking-tight">Transaction Ledger</h3>
                  <p className="text-sm text-muted-foreground font-medium">Recent procurement history</p>
                </div>
                <Link to="/customer/history" className="vps-button-secondary h-10 px-4 text-xs">
                  Full History <ArrowUpRight size={14} className="ml-1" />
                </Link>
              </div>

              <div className="space-y-4">
                {data.invoices.length > 0 ? data.invoices.slice(0, 3).map((inv, i) => (
                  <motion.div 
                    key={i} 
                    whileHover={{ x: 5 }}
                    className="flex justify-between items-center p-5 bg-card border border-border rounded-radius-md hover:border-primary/30 transition-all shadow-sm"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-radius-md bg-primary/5 text-primary flex items-center justify-center">
                        <Package size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-black text-primary uppercase tracking-tighter mb-0.5">INV-#{inv.id}</p>
                        <p className="text-sm font-bold text-foreground truncate max-w-[250px]">
                          {inv.items?.length > 0 
                            ? inv.items.map(it => it.partName || it.part?.name).join(', ') 
                            : 'Maintenance Service'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-foreground">Rs {inv.finalAmount?.toLocaleString()}</p>
                      <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{new Date(inv.date || inv.createdAt).toLocaleDateString()}</p>
                    </div>
                  </motion.div>
                )) : (
                  <div className="py-10 text-center text-muted-foreground font-medium bg-muted/5 border border-dashed border-border rounded-radius-md">
                    No transaction data available.
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            {/* Quick Link Actions */}
            <Card className="p-8 bg-primary/5 border-primary/20">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <Zap size={20} className="text-primary" />
                Rapid Execution
              </h3>
              <div className="space-y-3">
                {[
                  { label: 'Schedule Service', path: '/customer/appointments', icon: Calendar },
                  { label: 'Request Components', path: '/customer/part-requests', icon: Package },
                  { label: 'System Preferences', path: '/customer/profile', icon: Settings },
                  { label: 'Review Hub', path: '/customer/reviews', icon: Star }
                ].map((link, i) => (
                  <Link 
                    key={i}
                    to={link.path} 
                    className="flex items-center justify-between p-4 bg-card border border-border rounded-radius-md hover:border-primary/50 hover:bg-card transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <link.icon size={18} className="text-muted-foreground group-hover:text-primary transition-colors" />
                      <span className="text-sm font-bold text-muted-foreground group-hover:text-foreground">{link.label}</span>
                    </div>
                    <ChevronRight size={16} className="text-muted-foreground group-hover:text-primary transition-all group-hover:translate-x-1" />
                  </Link>
                ))}
              </div>
            </Card>

            {/* Support/Info */}
            <Card className="p-8 bg-muted/30 border-border/50">
              <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-4">Protocol Support</h4>
              <p className="text-xs text-muted-foreground font-medium leading-relaxed mb-6">
                Encountering synchronization issues or technical anomalies? Our operatives are available for resolution.
              </p>
              <button className="w-full py-3 text-[10px] font-black uppercase tracking-[0.2em] text-primary bg-primary/10 rounded-radius-md hover:bg-primary/20 transition-all border border-primary/20">
                Contact Identity Support
              </button>
            </Card>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
}

