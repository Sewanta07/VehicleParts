import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Mail, 
  ShieldCheck, 
  Save, 
  Shield,
  Clock
} from 'lucide-react';
import Layout from '../../components/Layout';
import { getMyUserProfile, updateMyUserProfile, updateMyUserProfileForm } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const UserProfile: React.FC = () => {
  const { user, updateName } = useAuth();
  const [form, setForm] = useState({ fullName: '', email: '', role: '', imageUrl: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getMyUserProfile();
        setForm({
          fullName: res.data.fullName || '',
          email: res.data.email || '',
          role: res.data.role || user?.role || '',
          imageUrl: res.data.imageUrl || ''
        });
        if (res.data.imageUrl) setPreviewUrl(res.data.imageUrl)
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
      let res;
      if (selectedFile) {
        const fd = new FormData();
        fd.append('FullName', form.fullName.trim());
        fd.append('Email', form.email.trim());
        fd.append('ProfileImage', selectedFile);
        console.debug('Uploading profile image, form keys:', Array.from(fd.keys()));
        try {
          res = await updateMyUserProfileForm(fd);
          console.debug('Upload response', res);
        } catch (uploadErr: any) {
          console.error('Upload failed', uploadErr?.response || uploadErr);
          throw uploadErr;
        }
      } else {
        res = await updateMyUserProfile({
          fullName: form.fullName.trim(),
          email: form.email.trim()
        });
      }
      const updatedImageUrl = res.data?.imageUrl || form.imageUrl || '';
      setForm(prev => ({ ...prev, imageUrl: updatedImageUrl }));
      if (updatedImageUrl) setPreviewUrl(updatedImageUrl)
      if (updateName) updateName(form.fullName.trim());
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to commit profile updates.');
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setSelectedFile(file);
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const initials = (form.fullName || user?.fullName || 'U').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  // Role-based theme color
  const themeColor = user?.role === 'Admin' ? '#FF5A1F' : user?.role === 'Staff' ? '#3B82F6' : '#10B981';

  return (
    <Layout 
      title="Account Settings" 
      subtitle="Manage your professional profile and security preferences."
    >
      <div className="max-w-5xl mx-auto space-y-8 pb-10 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Avatar & Quick Links */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-card border border-border shadow-2xl rounded-2xl overflow-hidden group">
              <div className="bg-slate-900 p-8 flex flex-col items-center text-center text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 rotate-12">
                  <ShieldCheck size={120} />
                </div>
                
                <div className="relative">
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    className="w-28 h-28 rounded-full shadow-2xl mb-4 ring-4 ring-white/10 relative overflow-hidden flex items-center justify-center"
                    style={{ background: themeColor, color: '#fff' }}
                  >
                    {previewUrl ? (
                      <img src={previewUrl} alt="Profile" className="w-full h-full object-cover rounded-full" />
                    ) : form.imageUrl ? (
                      <img src={form.imageUrl} alt="Profile" className="w-full h-full object-cover rounded-full" />
                    ) : (
                      <span className="text-3xl font-black">{initials}</span>
                    )}
                  </motion.div>
                  <div className="mt-2 flex items-center gap-2 justify-center">
                    <label htmlFor="profileImage" className="text-xs font-bold bg-white/8 text-white px-3 py-1 rounded-md cursor-pointer ui-transition hover:opacity-90">Change Photo</label>
                    <input id="profileImage" type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                    {previewUrl && (
                      <button type="button" onClick={() => { setSelectedFile(null); setPreviewUrl(''); }} className="text-xs text-white/80">Remove</button>
                    )}
                  </div>
                  <div title="Verified" className="absolute -bottom-2 -right-2 w-9 h-9 bg-emerald-500 rounded-full border-4 border-slate-900 flex items-center justify-center shadow-lg ring-2 ring-white">
                    <Shield size={13} className="text-white" />
                  </div>
                </div>

                <h3 className="text-xl font-bold tracking-tight">{form.fullName || 'User'}</h3>
                <p className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em] mt-2">{form.role} Operative</p>
                
                <div className="mt-6 flex gap-2 w-full items-center justify-center">
                  <div className="flex items-center gap-3 bg-white/6 py-2 px-3 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block shadow-sm" />
                    <span className="text-[11px] font-bold text-white/80 uppercase tracking-wide">Profile Verified</span>
                  </div>
                </div>
              </div>

            </div>

            <div 
              className="p-6 text-white relative overflow-hidden rounded-2xl shadow-2xl"
              style={{ background: themeColor }}
            >
              <div className="absolute -bottom-4 -right-4 text-white/10 rotate-12">
                <ShieldCheck size={100} />
              </div>
              <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-1">Security Score</p>
              <h3 className="text-3xl font-black tracking-tight">EXCELLENT</h3>
              <div className="mt-6 w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                <div className="bg-white h-full w-[94%] shadow-sm" />
              </div>
            </div>
          </div>

          {/* Right Column: Edit Form */}
          <div className="lg:col-span-8">
            <div className="bg-card border border-border shadow-2xl rounded-2xl h-full p-8">
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-foreground tracking-tight">Profile Integrity</h3>
                <p className="text-sm text-muted-foreground font-medium">Update your core identity and communication parameters.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-bold flex items-center gap-3"
                  >
                    <Shield size={18} /> {error}
                  </motion.div>
                )}
                {success && (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-sm font-bold flex items-center gap-3"
                  >
                    <ShieldCheck size={18} /> Profile synchronized successfully.
                  </motion.div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1.5">Legal Full Name</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                        <input 
                          type="text"
                          value={form.fullName}
                          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                          required
                          className="w-full pl-10 py-2.5 text-sm bg-muted border border-border rounded-xl focus:ring-2 focus:ring-offset-1 focus:outline-none transition-shadow text-foreground"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1.5">Communications Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                        <input 
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          required
                          className="w-full pl-10 py-2.5 text-sm bg-muted border border-border rounded-xl focus:ring-2 focus:ring-offset-1 focus:outline-none transition-shadow text-foreground"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Assigned Protocol Role</label>
                      <div className="flex items-center gap-3 px-4 py-4 bg-muted/30 border border-border rounded-xl">
                        <ShieldCheck size={20} style={{ color: themeColor }} />
                        <span className="text-sm font-bold text-foreground uppercase tracking-wider">{form.role}</span>
                      </div>
                      <p className="text-[10px] text-muted-foreground font-medium ml-1">Permissions are managed by System Root.</p>
                    </div>
                  </div>
                </div>

                <div className="pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="flex flex-col gap-1">
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Last Protocol Sync</p>
                    <p className="text-xs font-bold text-foreground">Recent changes active</p>
                  </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button 
                      type="submit" 
                      disabled={saving} 
                      className="w-full sm:w-auto px-10 py-3 rounded-xl font-semibold text-white transform-gpu transition-all disabled:opacity-50 flex items-center justify-center shadow-lg hover:scale-105 active:scale-100"
                      style={{ background: themeColor, boxShadow: `0 12px 30px -8px ${themeColor}60` }}
                      aria-pressed={saving}
                    >
                      {saving ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <><Save size={18} className="mr-2" /> Synchronize Profile</>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default UserProfile;
