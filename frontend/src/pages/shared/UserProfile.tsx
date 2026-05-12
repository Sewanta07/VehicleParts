import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Mail, 
  ShieldCheck, 
  Save, 
  Camera,
  ChevronRight,
  Shield,
  Clock,
  Settings,
  Bell,
  Lock
} from 'lucide-react';
import Layout from '../../components/Layout';
import { getMyUserProfile, updateMyUserProfile } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import AvatarCircle from '../../components/ui/AvatarCircle';

const UserProfile: React.FC = () => {
  const { user, updateName } = useAuth();
  const [form, setForm] = useState({ fullName: '', email: '', role: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getMyUserProfile();
        setForm({
          fullName: res.data.fullName || '',
          email: res.data.email || '',
          role: res.data.role || user?.role || ''
        });
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Failed to load profile metadata.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.role]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess(false);
    try {
      await updateMyUserProfile({
        fullName: form.fullName.trim(),
        email: form.email.trim()
      });
      updateName(form.fullName.trim());
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to commit profile updates.');
    } finally {
      setSaving(false);
    }
  };

  const initials = (form.fullName || user?.fullName || 'U').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <Layout 
      title="Account Settings" 
      subtitle="Manage your professional profile and security preferences."
    >
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Avatar & Quick Links */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="p-0 border-none shadow-2xl overflow-hidden group">
              <div className="bg-slate-900 p-8 flex flex-col items-center text-center text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 rotate-12">
                  <ShieldCheck size={120} />
                </div>
                
                <div className="relative">
                  <div className="w-24 h-24 rounded-3xl bg-orange-500 flex items-center justify-center text-3xl font-black shadow-2xl mb-4 border-4 border-white/10 relative overflow-hidden">
                    {initials}
                    <button className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                      <Camera size={20} className="text-white" />
                    </button>
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-500 rounded-full border-4 border-slate-900 flex items-center justify-center shadow-lg">
                    <Shield size={12} className="text-white" />
                  </div>
                </div>

                <h3 className="text-xl font-black tracking-tight">{form.fullName || 'Admin User'}</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">{form.role} Member</p>
                
                <div className="mt-6 flex gap-2 w-full">
                  <Badge className="bg-white/10 text-white border-none flex-1 justify-center py-1.5">
                    <Clock size={12} className="mr-1.5 opacity-60" /> Verified
                  </Badge>
                </div>
              </div>

              <div className="p-4 space-y-1">
                {[
                  { icon: User, label: 'Personal Information', active: true },
                  { icon: Lock, label: 'Security & Password', active: false },
                  { icon: Bell, label: 'Notifications', active: false },
                  { icon: Settings, label: 'System Preferences', active: false },
                ].map((item, i) => (
                  <button 
                    key={i}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 ${item.active ? 'bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5'}`}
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
                <ShieldCheck size={100} />
              </div>
              <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-1">Security Score</p>
              <h3 className="text-3xl font-black tracking-tight">Excellent</h3>
              <div className="mt-6 w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                <div className="bg-white h-full w-[94%] shadow-sm" />
              </div>
            </Card>
          </div>

          {/* Right Column: Edit Form */}
          <div className="lg:col-span-8">
            <Card 
              title="Profile Details" 
              subtitle="Update your name and primary communication email."
              className="border-none shadow-2xl h-full"
            >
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
                    <ShieldCheck size={18} /> Profile synchronized successfully.
                  </motion.div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-6">
                    <Input 
                      label="Full Name"
                      placeholder="Enter your legal name"
                      icon={User}
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      required
                    />
                    <Input 
                      label="Email Address"
                      type="email"
                      placeholder="name@vehicleparts.com"
                      icon={Mail}
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">System Role</label>
                      <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                        <ShieldCheck size={20} className="text-orange-500" />
                        <span className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight">{form.role}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-medium ml-1">Permissions are managed by the System Root.</p>
                    </div>
                  </div>
                </div>

                <div className="pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="flex flex-col gap-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Last Updated</p>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">Recent changes applied today</p>
                  </div>
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <Button 
                      type="submit" 
                      loading={saving} 
                      icon={Save} 
                      className="w-full sm:w-auto shadow-xl shadow-orange-500/20 px-8"
                    >
                      Save Profile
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

export default UserProfile;
