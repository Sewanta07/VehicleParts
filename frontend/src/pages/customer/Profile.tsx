import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  ShieldCheck, 
  Save, 
  CreditCard,
  ChevronRight,
  Camera,
  Settings,
  Bell,
  Lock,
  Shield,
  Activity
} from 'lucide-react';
import Layout from '../../components/Layout';
import { getMyProfile, updateMyProfile } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';

const CustomerProfile: React.FC = () => {
  const { user, updateName } = useAuth();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', address: '', creditBalance: 0 });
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

  const initials = (form.fullName || user?.fullName || 'C').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <Layout 
      title="Profile & Security" 
      subtitle="Manage your personal details, contact info, and account preferences."
    >
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Stats & Nav */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="p-0 border-none shadow-2xl overflow-hidden">
              <div className="bg-slate-900 p-8 flex flex-col items-center text-center text-white relative">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                  <ShieldCheck size={120} />
                </div>
                
                <div className="relative group">
                  <div className="w-24 h-24 rounded-3xl bg-orange-500 flex items-center justify-center text-4xl font-black shadow-2xl mb-4 border-4 border-white/10 relative overflow-hidden">
                    {initials}
                    <button className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                      <Camera size={20} className="text-white" />
                    </button>
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-500 rounded-full border-4 border-slate-900 flex items-center justify-center">
                    <Shield size={12} className="text-white" />
                  </div>
                </div>

                <h3 className="text-xl font-black tracking-tight">{form.fullName || 'User Profile'}</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Verified Customer</p>
                
                <div className="mt-4 flex gap-2">
                  <Badge className="bg-white/10 text-white border-none backdrop-blur-sm">Platinum Member</Badge>
                </div>
              </div>

              <div className="p-4 space-y-1">
                {[
                  { icon: User, label: 'Account Details', active: true },
                  { icon: Lock, label: 'Password & Auth', active: false },
                  { icon: Bell, label: 'Communication', active: false },
                  { icon: Settings, label: 'Preferences', active: false },
                ].map((item, i) => (
                  <button 
                    key={i}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${item.active ? 'bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400 font-bold' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5'}`}
                  >
                    <div className="flex items-center gap-3 text-sm">
                      <item.icon size={18} />
                      {item.label}
                    </div>
                    {item.active && <ChevronRight size={14} />}
                  </button>
                ))}
              </div>
            </Card>

            <Card className="p-6 border-none shadow-xl bg-orange-500 text-white relative overflow-hidden">
              <div className="absolute -bottom-4 -right-4 text-white/10 rotate-12">
                <CreditCard size={100} />
              </div>
              <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-1">Available Credit</p>
              <h3 className="text-3xl font-black tracking-tight">Rs {Number(form.creditBalance || 0).toLocaleString()}</h3>
              <div className="mt-6 flex gap-2 relative z-10">
                <Button size="sm" className="bg-white text-slate-900 hover:bg-slate-100 flex-1 font-bold">Top Up Wallet</Button>
              </div>
            </Card>
          </div>

          {/* Right Column: Profile Form */}
          <div className="lg:col-span-8">
            <Card title="Profile Information" subtitle="Update your contact and identification records.">
              <form onSubmit={handleSubmit} className="mt-8 space-y-8">
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm font-bold flex items-center gap-3"
                  >
                    <Shield size={18} /> {error}
                  </motion.div>
                )}
                {success && (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-sm font-bold flex items-center gap-3"
                  >
                    <ShieldCheck size={18} /> Profile successfully updated.
                  </motion.div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input 
                    label="Full Name"
                    placeholder="Enter your registered name"
                    icon={User}
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    required
                  />
                  <Input 
                    label="Email Address"
                    type="email"
                    placeholder="name@example.com"
                    icon={Mail}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                  <Input 
                    label="Phone Number"
                    placeholder="+977-XXXXXXXXXX"
                    icon={Phone}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    required
                  />
                  <Input 
                    label="Primary Address"
                    placeholder="Street, City, District"
                    icon={MapPin}
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    required
                  />
                </div>

                <div className="pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <Activity size={14} className="text-orange-500" />
                    Last Sync: Just now
                  </div>
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <Button 
                      type="submit" 
                      loading={saving} 
                      icon={Save} 
                      className="w-full sm:w-auto shadow-xl shadow-orange-500/20 px-8"
                    >
                      Save Changes
                    </Button>
                  </div>
                </div>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CustomerProfile;
