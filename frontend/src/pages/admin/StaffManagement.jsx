import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, UserPlus, Search, Mail, ShieldCheck, ShieldAlert, Clock, X, Lock, User, CheckCircle2, AlertCircle
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { activateStaffUser, createStaffUser, deactivateStaffUser, getStaffUsers } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import AvatarCircle from '../../components/ui/AvatarCircle';

export default function StaffManagement() {
  const { user } = useAuth();
  const [staff, setStaff] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ fullName: '', email: '', password: 'Staff@123' });
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      const res = await getStaffUsers();
      setStaff(res.data || []);
    } catch (err) {
      setError('Failed to load staff records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = staff.filter((s) =>
    s.fullName.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await createStaffUser({
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        phone: '',
        address: ''
      });
      setForm({ fullName: '', email: '', password: 'Staff@123' });
      setShowCreate(false);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not create staff account.');
      setLoading(false);
    }
  };

  const handleStatusToggle = async (id, isActive) => {
    try {
      setLoading(true);
      if (isActive) await deactivateStaffUser(id);
      else await activateStaffUser(id);
      await load();
    } catch (err) {
      setError(`Failed to ${isActive ? 'deactivate' : 'activate'} account.`);
      setLoading(false);
    }
  };

  const tableColumns = [
    { 
      header: 'Staff Member', 
      accessorKey: 'fullName',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <AvatarCircle name={row.fullName} size="md" className="bg-muted text-foreground border border-border" />
          <div className="flex flex-col">
            <span className="font-bold text-foreground leading-tight">{row.fullName}</span>
            <span className="text-[10px] text-primary font-bold uppercase tracking-widest mt-0.5">System Staff</span>
          </div>
        </div>
      ) 
    },
    { 
      header: 'Email Address', 
      accessorKey: 'email',
      cell: (row) => (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Mail size={14} />
          {row.email}
        </div>
      ) 
    },
    { 
      header: 'Status', 
      accessorKey: 'isActive',
      cell: (row) => (
        <Badge variant={row.isActive ? 'success' : 'danger'}>
          {row.isActive ? 'Active Access' : 'Suspended'}
        </Badge>
      ) 
    },
    { 
      header: 'Onboarding Date', 
      accessorKey: 'createdAt',
      cell: (row) => (
        <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
          <Clock size={14} />
          {new Date(row.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
      ) 
    },
    { 
      header: 'Operations', 
      id: 'actions',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <button 
            onClick={() => handleStatusToggle(row.id, row.isActive)}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs font-bold transition-colors ${
              row.isActive 
                ? 'bg-danger/10 text-danger hover:bg-danger/20 border border-danger/20' 
                : 'bg-success/10 text-success hover:bg-success/20 border border-success/20'
            }`}
          >
            {row.isActive ? <ShieldAlert size={14} /> : <ShieldCheck size={14} />}
            {row.isActive ? 'Suspend' : 'Reinstate'}
          </button>
        </div>
      ) 
    }
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Staff Management</h1>
            <p className="text-muted-foreground mt-1">Manage staff accounts, permissions, and security.</p>
          </div>
          <button 
            onClick={() => setShowCreate(true)}
            className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center"
          >
            <UserPlus size={18} /> Add Staff Member
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-danger/10 border border-danger/20 text-danger flex items-center gap-3">
            <AlertCircle size={20} />
            <p className="text-sm font-bold">{error}</p>
          </div>
        )}

        {/* List Section */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
              System Personnel <Badge>{staff.length}</Badge>
            </h3>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="text"
                placeholder="Search staff..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 py-2 text-sm bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <DataTable 
            columns={tableColumns} 
            data={filtered} 
            isLoading={loading}
          />
        </div>
      </div>

      {/* Creation Modal */}
      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Onboard New Staff"
      >
        <div className="mb-6">
          <p className="text-sm text-muted-foreground">Create a new staff account. They will be able to manage inventory and assist customers.</p>
        </div>

        <form onSubmit={handleCreate} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Full Name</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User size={18} className="text-muted-foreground" />
              </div>
              <input 
                type="text"
                value={form.fullName}
                onChange={e => setForm({...form, fullName: e.target.value})}
                required
                className="w-full pl-10 py-3 bg-card border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                placeholder="e.g. Robert Wilson"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail size={18} className="text-muted-foreground" />
              </div>
              <input 
                type="email"
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                required
                className="w-full pl-10 py-3 bg-card border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                placeholder="staff@autopartspro.systems"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Temporary Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock size={18} className="text-muted-foreground" />
              </div>
              <input 
                type="text"
                value={form.password}
                onChange={e => setForm({...form, password: e.target.value})}
                required
                className="w-full pl-10 py-3 bg-card border border-border rounded-md text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 font-mono text-sm"
              />
            </div>
            <p className="text-[10px] text-muted-foreground mt-2 uppercase tracking-wider">They can change this after their first login.</p>
          </div>

          <div className="flex gap-3 pt-6 mt-2 border-t border-border">
            <button 
              type="button" 
              onClick={() => setShowCreate(false)}
              className="px-4 py-2 border border-border rounded-radius-md text-foreground hover:bg-muted font-medium transition-all flex-1"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="bg-primary text-primary-foreground px-4 py-2 rounded-radius-md hover:bg-primary/90 font-medium transition-all flex-[2] flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Create Account <CheckCircle2 size={18} /></>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
