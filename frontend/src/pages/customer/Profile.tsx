import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, Mail, Phone, MapPin, ShieldCheck, Save, CreditCard,
  ChevronRight, Camera, Settings, Bell, Lock, Shield, Activity, Car, AlertCircle
} from 'lucide-react';
import CustomerLayout from '../../components/CustomerLayout';
import { getMyProfile, updateMyProfile, updateMyProfileImage, addMyVehicle, removeMyVehicle, updateMyVehicle } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import AvatarCircle from '../../components/ui/AvatarCircle';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';

interface Vehicle {
  id: number;
  make: string;
  model: string;
  year: number;
  vehicleNumber: string;
}

const CustomerProfile: React.FC = () => {
  const { user, updateName } = useAuth();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', address: '', creditBalance: 0, imageUrl: '' });
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isAddVehicleOpen, setIsAddVehicleOpen] = useState(false);
  const [isEditVehicleOpen, setIsEditVehicleOpen] = useState(false);
  const [vehicleForm, setVehicleForm] = useState({ make: '', model: '', year: '', vehicleNumber: '' });
  const [vehicleLoading, setVehicleLoading] = useState(false);
  const [editingVehicleId, setEditingVehicleId] = useState<number | null>(null);
  const [customerId, setCustomerId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');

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
          creditBalance: profile.creditBalance || 0,
          imageUrl: profile.imageUrl || ''
        });
        setPreviewUrl(profile.imageUrl || '');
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
        address: form.address
      });

      if (selectedFile) {
        const fd = new FormData();
        fd.append('ProfileImage', selectedFile);
        const imageRes = await updateMyProfileImage(fd);
        const imageUrl = imageRes.data?.imageUrl || '';
        if (imageUrl) {
          setForm((prev) => ({ ...prev, imageUrl }));
          setPreviewUrl(imageUrl);
        }
      }

      updateName(form.fullName);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError('Failed to commit profile updates.');
    } finally {
      setSaving(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setSelectedFile(file);
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setVehicleLoading(true);
    try {
      const payload = {
        make: vehicleForm.make,
        model: vehicleForm.model,
        year: vehicleForm.year ? parseInt(vehicleForm.year) : 0,
        vehicleNumber: vehicleForm.vehicleNumber
      };
      await addMyVehicle(payload);
      const res = await getMyProfile();
      setVehicles(res.data.vehicles || []);
      setIsAddVehicleOpen(false);
      setVehicleForm({ make: '', model: '', year: '', vehicleNumber: '' });
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to add vehicle.');
    } finally {
      setVehicleLoading(false);
    }
  };

  return (
    <CustomerLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Profile & Security</h1>
          <p className="text-muted-foreground mt-1">Manage your personal details, contact info, and vehicles.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Stats & Nav */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="bg-muted p-8 flex flex-col items-center text-center relative border-b border-border">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                  <ShieldCheck size={120} />
                </div>
                
                <div className="relative group mb-4">
                  <div className="w-24 h-24 rounded-full border-4 border-card shadow-xl overflow-hidden bg-primary text-primary-foreground">
                    {previewUrl ? (
                      <img src={previewUrl} alt="Customer profile" className="w-full h-full object-cover" />
                    ) : (
                      <AvatarCircle name={form.fullName || user?.fullName || 'User'} size="xl" className="w-24 h-24 text-2xl !rounded-none" />
                    )}
                  </div>
                  <label htmlFor="customer-profile-image" className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 cursor-pointer">
                    <Camera size={20} className="text-white" />
                  </label>
                  <input id="customer-profile-image" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                  <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-success rounded-full border-4 border-muted flex items-center justify-center">
                    <Shield size={12} className="text-white" />
                  </div>
                </div>

                <h3 className="text-xl font-bold text-foreground tracking-tight">{form.fullName || 'User Profile'}</h3>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Verified Customer</p>
                
                <div className="mt-4 flex gap-2 relative z-10">
                  <Badge variant="success">VIP Member</Badge>
                </div>
              </div>
              </div>

            {/* Credit Balance Card */}
            <div className="bg-gradient-to-br from-card to-muted border border-border rounded-2xl p-6 shadow-sm relative overflow-hidden">
              <div className="absolute -bottom-4 -right-4 text-white/5">
                <CreditCard size={100} />
              </div>
              <div className="relative z-10">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Wallet Balance</p>
                <h3 className="text-3xl font-mono font-black text-foreground tracking-tight">Rs {Number(form.creditBalance || 0).toLocaleString()}</h3>
                <div className="mt-6 flex gap-3">
                  <button className="btn-secondary w-full text-xs py-2">Top Up Wallet</button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Profile Form & Vehicles */}
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-foreground">Profile Information</h3>
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Update contact and ID records</p>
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-muted p-6 rounded-xl border border-border">
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                      <input 
                        type="text"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        required
                        className="w-full bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary rounded-md pl-10 py-2.5"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                      <input 
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        required
                        className="w-full bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary rounded-md pl-10 py-2.5"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                      <input 
                        type="text"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        required
                        className="w-full bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary rounded-md pl-10 py-2.5"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Primary Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                      <input 
                        type="text"
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                        required
                        className="w-full bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary rounded-md pl-10 py-2.5"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    <Activity size={14} className="text-primary" />
                    Last Sync: Just now
                  </div>
                  <button 
                    type="submit" 
                    disabled={saving} 
                    className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2"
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
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold text-foreground">Registered Vehicles</h3>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Manage your cars</p>
                </div>
                <button onClick={() => setIsAddVehicleOpen(true)} className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
                  + Add Vehicle
                </button>
              </div>

              <div className="space-y-4">
                {vehicles.length > 0 ? (
                  vehicles.map((v, i) => (
                    <div key={i} className="flex items-center gap-4 bg-muted p-4 rounded-xl border border-border hover:border-primary/30 transition-colors group">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                        <Car size={24} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-foreground leading-tight">{v.make} {v.model}</p>
                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mt-0.5">Year: {v.year}</p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-2 justify-end">
                          <Badge variant="secondary" className="font-mono text-xs">{v.vehicleNumber}</Badge>
                          <div className="flex items-center gap-2">
                            <button type="button" onClick={async () => {
                              // Open edit modal with data
                              setEditingVehicleId(v.id);
                              setVehicleForm({ make: v.make, model: v.model, year: String(v.year), vehicleNumber: v.vehicleNumber });
                              setIsEditVehicleOpen(true);
                            }} className="text-xs font-bold text-primary hover:underline">Edit</button>
                            <button type="button" onClick={async () => {
                              if (!confirm('Delete this vehicle?')) return;
                              try {
                                await removeMyVehicle(v.id);
                                const res = await getMyProfile();
                                setVehicles(res.data.vehicles || []);
                              } catch (err: any) {
                                setError(err?.response?.data?.message || 'Failed to delete vehicle.');
                              }
                            }} className="text-xs font-bold text-danger hover:underline">Delete</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 bg-muted rounded-xl border border-dashed border-border">
                    <p className="text-sm font-bold text-muted-foreground">No vehicles registered.</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>

      <Modal isOpen={isAddVehicleOpen} onClose={() => setIsAddVehicleOpen(false)} title="Add New Vehicle">
        <form onSubmit={handleAddVehicle} className="space-y-4">
          <Input label="Make (Brand)" required value={vehicleForm.make} onChange={e => setVehicleForm({...vehicleForm, make: e.target.value})} placeholder="e.g. Toyota" />
          <Input label="Model" required value={vehicleForm.model} onChange={e => setVehicleForm({...vehicleForm, model: e.target.value})} placeholder="e.g. Camry" />
          <Input label="Year" type="number" required value={vehicleForm.year} onChange={e => setVehicleForm({...vehicleForm, year: e.target.value})} placeholder="e.g. 2022" />
          <Input label="Vehicle Number" required value={vehicleForm.vehicleNumber} onChange={e => setVehicleForm({...vehicleForm, vehicleNumber: e.target.value})} placeholder="e.g. ABC-1234" />
          <div className="flex gap-3 pt-4 border-t border-border mt-6">
            <button type="button" onClick={() => setIsAddVehicleOpen(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={vehicleLoading} className="btn-primary flex-[2]">
              {vehicleLoading ? 'Adding...' : 'Add Vehicle'}
            </button>
          </div>
        </form>
      </Modal>
      <Modal isOpen={isEditVehicleOpen} onClose={() => { setIsEditVehicleOpen(false); setEditingVehicleId(null); }} title="Edit Vehicle">
        <form onSubmit={async (e) => {
          e.preventDefault();
          if (!editingVehicleId) return;
          setVehicleLoading(true);
          try {
            const payload = {
              make: vehicleForm.make,
              model: vehicleForm.model,
              year: vehicleForm.year ? parseInt(vehicleForm.year) : 0,
              vehicleNumber: vehicleForm.vehicleNumber
            };
            await updateMyVehicle(editingVehicleId, payload);
            const res = await getMyProfile();
            setVehicles(res.data.vehicles || []);
            setIsEditVehicleOpen(false);
            setEditingVehicleId(null);
          } catch (err: any) {
            setError(err?.response?.data?.message || 'Failed to update vehicle.');
          } finally {
            setVehicleLoading(false);
          }
        }} className="space-y-4">
          <Input label="Make (Brand)" required value={vehicleForm.make} onChange={e => setVehicleForm({...vehicleForm, make: e.target.value})} placeholder="e.g. Toyota" />
          <Input label="Model" required value={vehicleForm.model} onChange={e => setVehicleForm({...vehicleForm, model: e.target.value})} placeholder="e.g. Camry" />
          <Input label="Year" type="number" required value={vehicleForm.year} onChange={e => setVehicleForm({...vehicleForm, year: e.target.value})} placeholder="e.g. 2022" />
          <Input label="Vehicle Number" required value={vehicleForm.vehicleNumber} onChange={e => setVehicleForm({...vehicleForm, vehicleNumber: e.target.value})} placeholder="e.g. ABC-1234" />
          <div className="flex gap-3 pt-4 border-t border-border mt-6">
            <button type="button" onClick={() => { setIsEditVehicleOpen(false); setEditingVehicleId(null); }} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={vehicleLoading} className="btn-primary flex-[2]">
              {vehicleLoading ? 'Updating...' : 'Update Vehicle'}
            </button>
          </div>
        </form>
      </Modal>
    </CustomerLayout>
  );
};

export default CustomerProfile;
