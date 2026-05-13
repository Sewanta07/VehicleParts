import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, Mail, Phone, MapPin, ShieldCheck, Save, CreditCard,
  ChevronRight, Camera, Settings, Bell, Lock, Shield, Activity, Car, AlertCircle
} from 'lucide-react';
import CustomerLayout from '../../components/CustomerLayout';
import { getMyProfile, updateMyProfile } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import AvatarCircle from '../../components/ui/AvatarCircle';

const CustomerProfile: React.FC = () => {
  const { user, updateName } = useAuth();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', address: '', creditBalance: 0 });
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await getMyProfile();
        const profile = res.data;
        setCustomerId(profile.id);
        setForm({
          fullName: profile.fullName || '',
          email: profile.email || '',
          phone: profile.phone || '',
          address: profile.address || '',
          creditBalance: profile.creditBalance || 0
        });
        setVehicles(profile.vehicles || []);
      } catch (err: any) {
        setError('Failed to synchronize profile metadata.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) return;
    setSaving(true);
    setError('');
    setSuccess(false);
    try {
      await updateMyProfile({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        creditBalance: form.creditBalance
      });
      updateName(form.fullName);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError('Failed to commit profile updates.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <CustomerLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Profile & Security</h1>
          <p className="text-text-muted mt-1">Manage your personal details, contact info, and vehicles.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Stats & Nav */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="bg-surface-2 p-8 flex flex-col items-center text-center relative border-b border-border">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                  <ShieldCheck size={120} />
                </div>
                
                <div className="relative group mb-4">
                  <AvatarCircle name={form.fullName || user?.fullName || 'User'} size="xl" className="bg-brand text-white border-4 border-surface w-24 h-24 text-2xl shadow-xl" />
                  <button className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <Camera size={20} className="text-white" />
                  </button>
                  <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-success rounded-full border-4 border-surface-2 flex items-center justify-center">
                    <Shield size={12} className="text-white" />
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white tracking-tight">{form.fullName || 'User Profile'}</h3>
                <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mt-1">Verified Customer</p>
                
                <div className="mt-4 flex gap-2 relative z-10">
                  <Badge variant="success">VIP Member</Badge>
                </div>
              </div>

              <div className="p-4 space-y-1 bg-surface">
                {[
                  { icon: User, label: 'Account Details', active: true },
                  { icon: Car, label: 'My Vehicles', active: false },
                  { icon: Lock, label: 'Password & Auth', active: false },
                  { icon: Bell, label: 'Notifications', active: false },
                  { icon: Settings, label: 'Preferences', active: false },
                ].map((item, i) => (
                  <button 
                    key={i}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${item.active ? 'bg-brand/10 text-brand font-bold border border-brand/20' : 'text-text-muted border border-transparent hover:bg-surface-2 hover:text-white'}`}
                  >
                    <div className="flex items-center gap-3 text-sm">
                      <item.icon size={18} />
                      {item.label}
                    </div>
                    {item.active && <ChevronRight size={14} />}
                  </button>
                ))}
              </div>
            </div>

            {/* Credit Balance Card */}
            <div className="bg-gradient-to-br from-surface to-surface-2 border border-border rounded-2xl p-6 shadow-sm relative overflow-hidden">
              <div className="absolute -bottom-4 -right-4 text-white/5">
                <CreditCard size={100} />
              </div>
              <div className="relative z-10">
                <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">Wallet Balance</p>
                <h3 className="text-3xl font-mono font-black text-white tracking-tight">Rs {Number(form.creditBalance || 0).toLocaleString()}</h3>
                <div className="mt-6 flex gap-3">
                  <button className="vps-button-secondary w-full text-xs py-2">Top Up Wallet</button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Profile Form & Vehicles */}
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-white">Profile Information</h3>
                <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-0.5">Update contact and ID records</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm font-bold flex items-center gap-3"
                  >
                    <AlertCircle size={18} className="shrink-0" /> {error}
                  </motion.div>
                )}
                {success && (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 rounded-xl bg-success/10 border border-success/20 text-success text-sm font-bold flex items-center gap-3"
                  >
                    <ShieldCheck size={18} className="shrink-0" /> Profile successfully updated.
                  </motion.div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-surface-2 p-6 rounded-xl border border-border">
                  <div>
                    <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                      <input 
                        type="text"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        required
                        className="vps-input w-full pl-10"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                      <input 
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        required
                        className="vps-input w-full pl-10"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                      <input 
                        type="text"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        required
                        className="vps-input w-full pl-10"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Primary Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                      <input 
                        type="text"
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                        required
                        className="vps-input w-full pl-10"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-text-muted uppercase tracking-widest">
                    <Activity size={14} className="text-brand" />
                    Last Sync: Just now
                  </div>
                  <button 
                    type="submit" 
                    disabled={saving} 
                    className="vps-button-primary w-full sm:w-auto flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <><Save size={16} /> Save Changes</>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Vehicles Section */}
            <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold text-white">Registered Vehicles</h3>
                  <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-0.5">Manage your cars</p>
                </div>
                <button className="text-xs font-bold text-brand hover:underline flex items-center gap-1">
                  + Add Vehicle
                </button>
              </div>

              <div className="space-y-4">
                {vehicles.length > 0 ? (
                  vehicles.map((v, i) => (
                    <div key={i} className="flex items-center gap-4 bg-surface-2 p-4 rounded-xl border border-border hover:border-brand/30 transition-colors group">
                      <div className="w-12 h-12 rounded-lg bg-brand/10 text-brand flex items-center justify-center">
                        <Car size={24} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white leading-tight">{v.make} {v.model}</p>
                        <p className="text-[10px] text-text-muted font-bold uppercase tracking-wider mt-0.5">Year: {v.year}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant="secondary" className="font-mono text-xs">{v.vehicleNumber}</Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 bg-surface-2 rounded-xl border border-dashed border-border">
                    <p className="text-sm font-bold text-text-muted">No vehicles registered.</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default CustomerProfile;
