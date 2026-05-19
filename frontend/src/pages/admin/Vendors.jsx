import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Truck, UserPlus, Search, Mail, Phone, MapPin, User, Edit3, Trash2, 
  Plus, X, CheckCircle2, AlertCircle, Briefcase, Building2
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { createVendor, deleteVendor, getVendors, updateVendor } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import StatCard from '../../components/ui/StatCard';
import Input from '../../components/ui/Input';

export default function Vendors() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState('');
  
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', contactPerson: '', phone: '', email: '', address: '' });
  
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [vendorToDelete, setVendorToDelete] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      const res = await getVendors();
      setVendors(res.data || []);
    } catch (err) {
      setError('System could not synchronize supplier records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = vendors.filter((v) => 
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    v.contactPerson.toLowerCase().includes(search.toLowerCase())
  );

  const saveVendor = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      if (editing) await updateVendor(editing, form);
      else await createVendor(form);
      
      setForm({ name: '', contactPerson: '', phone: '', email: '', address: '' });
      setEditing(null);
      setShowModal(false);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Database transaction failure during supplier update.');
      setLoading(false);
    }
  };

  const startEdit = (v) => {
    setEditing(v.id);
    setForm({
      name: v.name,
      contactPerson: v.contactPerson,
      phone: v.phone,
      email: v.email,
      address: v.address
    });
    setShowModal(true);
  };

  const confirmDelete = (id) => {
    setVendorToDelete(id);
    setIsConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!vendorToDelete) return;
    try {
      setLoading(true);
      setError('');
      await deleteVendor(vendorToDelete);
      setIsConfirmOpen(false);
      setVendorToDelete(null);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Cannot delete supplier. They may have active parts in inventory.');
      setIsConfirmOpen(false);
      setLoading(false);
    }
  };

  const tableColumns = [
    { 
      header: 'Supplier Identity', 
      accessorKey: 'name',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-muted border border-border flex items-center justify-center text-muted-foreground">
            <Building2 size={20} />
          </div>
          <div>
            <p className="font-bold text-foreground leading-tight">{row.name}</p>
            <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-0.5">Active Partner</p>
          </div>
        </div>
      ) 
    },
    { 
      header: 'Key Contact', 
      accessorKey: 'contactPerson',
      cell: (row) => (
        <div className="flex flex-col">
          <span className="text-sm text-foreground font-medium">{row.contactPerson}</span>
          <span className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
            <Phone size={10} /> {row.phone}
          </span>
        </div>
      ) 
    },
    { 
      header: 'Official Email', 
      accessorKey: 'email',
      cell: (row) => (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Mail size={14} />
          {row.email || '—'}
        </div>
      ) 
    },
    { 
      header: 'Logistics Hub', 
      accessorKey: 'address',
      cell: (row) => (
        <div className="flex items-center gap-2 text-sm text-muted-foreground max-w-[200px]">
          <MapPin size={14} className="shrink-0" />
          <span className="truncate">{row.address || '—'}</span>
        </div>
      ) 
    },
    { 
      header: 'Actions', 
      id: 'actions',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <button 
            onClick={(e) => { e.stopPropagation(); startEdit(row); }}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            title="Update Details"
          >
            <Edit3 size={16} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); confirmDelete(row.id); }}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
            title="Terminate Relationship"
          >
            <Trash2 size={16} />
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
            <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Suppliers</h1>
            <p className="text-muted-foreground mt-1">Manage global supplier relationships and contact protocols.</p>
          </div>
          <button 
            onClick={() => {
              setEditing(null);
              setForm({ name: '', contactPerson: '', phone: '', email: '', address: '' });
              setShowModal(true);
            }}
            className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center"
          >
            <Plus size={18} /> Onboard Supplier
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-danger/10 border border-danger/20 text-danger flex items-center gap-3">
            <AlertCircle size={20} className="shrink-0" />
            <p className="text-sm font-bold">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <StatCard 
              title="Total Suppliers" 
              value={vendors.length} 
              icon={Truck} 
            />
            <div className="bg-card rounded-2xl border border-border p-6">
              <h3 className="text-sm font-bold text-foreground mb-2">Search Registry</h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  type="text"
                  placeholder="Supplier name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 py-2 text-sm bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>
          
          <div className="lg:col-span-3 bg-card rounded-2xl border border-border p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                Active Partners <Badge>{vendors.length}</Badge>
              </h3>
            </div>
            
            <DataTable 
              columns={tableColumns} 
              data={filtered} 
              isLoading={loading}
              onRowClick={(row) => navigate(`/admin/vendors/${row.id}`)}
            />
          </div>
        </div>
      </div>

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? "Update Partner Details" : "Onboard New Supplier"}
        maxWidth="max-w-xl"
      >
        <form onSubmit={saveVendor} className="space-y-5">
          <Input 
            label="Name"
            value={form.name}
            onChange={e => setForm({...form, name: e.target.value})}
            required
            placeholder="e.g. Global Parts Ltd."
            icon={Briefcase}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Contact Person"
              value={form.contactPerson}
              onChange={e => setForm({...form, contactPerson: e.target.value})}
              required
              placeholder="e.g. John Doe"
              icon={User}
            />
            <Input 
              label="Phone"
              value={form.phone}
              onChange={e => setForm({...form, phone: e.target.value})}
              required
              placeholder="+1 (555) 000-0000"
              icon={Phone}
            />
          </div>

          <Input 
            label="Email"
            type="email"
            value={form.email}
            onChange={e => setForm({...form, email: e.target.value})}
            placeholder="sales@supplier.com"
            icon={Mail}
          />

          <Input 
            label="Address"
            value={form.address}
            onChange={e => setForm({...form, address: e.target.value})}
            placeholder="Full physical address..."
            icon={MapPin}
          />

          <div className="flex gap-3 pt-6 mt-2 border-t border-border">
            <button 
              type="button" 
              onClick={() => setShowModal(false)}
              className="px-4 py-2 border border-border rounded-md text-foreground hover:bg-muted font-medium transition-all flex-1"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 font-medium transition-all flex-[2] flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>{editing ? 'Update Vendor' : 'Add Vendor'} <CheckCircle2 size={18} /></>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Terminate Relationship"
        message="Are you sure you want to permanently delete this supplier? If they have active parts linked in the inventory, this action will fail."
        confirmText="Terminate Supplier"
        isDanger={true}
      />
    </AdminLayout>
  );
}
