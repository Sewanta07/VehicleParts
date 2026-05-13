import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Package, Search, Plus, Edit3, Trash2, Download, TrendingDown, Truck, Layers, Settings, X, AlertCircle 
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { createPart, deletePart, getParts, getVendors, updatePart } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';

export default function Parts() {
  const { user } = useAuth();
  const [parts, setParts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [partToDelete, setPartToDelete] = useState(null);
  
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', category: '', price: '', stockQuantity: '', vendorId: '' });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      const [partsRes, vendorsRes] = await Promise.all([getParts(), getVendors()]);
      setParts(partsRes.data || []);
      setVendors(vendorsRes.data || []);
    } catch (err) {
      setError('Failed to load inventory data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = parts.filter((p) => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const savePart = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      description: form.description,
      category: form.category,
      price: Number(form.price),
      stockQuantity: Number(form.stockQuantity),
      vendorId: Number(form.vendorId)
    };
    try {
      setLoading(true);
      if (editing) await updatePart(editing, payload);
      else await createPart(payload);
      
      setForm({ name: '', description: '', category: '', price: '', stockQuantity: '', vendorId: '' });
      setEditing(null);
      setIsModalOpen(false);
      await load();
    } catch (err) {
      setError('Failed to save part. Please check your inputs.');
      setLoading(false);
    }
  };

  const startEdit = (p) => {
    setEditing(p.id);
    setForm({
      name: p.name,
      description: p.description || '',
      category: p.category,
      price: p.price,
      stockQuantity: p.stockQuantity,
      vendorId: p.vendorId
    });
    setIsModalOpen(true);
  };

  const confirmDelete = (id) => {
    setPartToDelete(id);
    setIsConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!partToDelete) return;
    try {
      setLoading(true);
      await deletePart(partToDelete);
      setIsConfirmOpen(false);
      setPartToDelete(null);
      await load();
    } catch (err) {
      setError('Failed to delete part.');
      setLoading(false);
    }
  };

  const tableColumns = [
    { 
      header: 'Part Details', 
      accessorKey: 'name',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-surface-2 border border-border flex items-center justify-center text-text-muted">
            <Settings size={20} />
          </div>
          <div>
            <p className="font-bold text-white leading-tight">{row.name}</p>
            <p className="text-[10px] text-brand font-bold uppercase tracking-widest mt-0.5">{row.category}</p>
          </div>
        </div>
      ) 
    },
    { 
      header: 'Unit Price', 
      accessorKey: 'price',
      cell: (row) => <span className="font-mono text-white font-bold">Rs {Number(row.price).toLocaleString()}</span> 
    },
    { 
      header: 'Stock Status', 
      accessorKey: 'stockQuantity',
      cell: (row) => {
        const isLow = row.stockQuantity <= 10;
        const isCritical = row.stockQuantity <= 5;
        return (
          <div className="flex flex-col gap-1 items-start">
            <Badge variant={isCritical ? 'danger' : isLow ? 'warning' : 'success'}>
              {row.stockQuantity} Units
            </Badge>
            {isLow && (
              <span className="text-[10px] font-bold text-danger flex items-center gap-1 mt-1">
                <AlertCircle size={10} /> LOW STOCK
              </span>
            )}
          </div>
        );
      } 
    },
    { 
      header: 'Vendor', 
      accessorKey: 'vendor',
      cell: (row) => (
        <div className="flex items-center gap-2 text-text-muted">
          <Truck size={14} />
          <span className="text-sm">{row.vendor?.name || '—'}</span>
        </div>
      ) 
    },
    { 
      header: 'Actions', 
      id: 'actions',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <button 
            onClick={() => startEdit(row)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-surface-2 hover:text-white transition-colors"
            title="Edit Part"
          >
            <Edit3 size={16} />
          </button>
          <button 
            onClick={() => confirmDelete(row.id)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-danger/10 hover:text-danger transition-colors"
            title="Delete Part"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ) 
    }
  ];

  const stats = [
    { title: 'Total Stock', value: parts.length, icon: Package },
    { title: 'Low Stock Items', value: parts.filter(p => p.stockQuantity <= 10).length, icon: TrendingDown, trend: { isPositive: false, value: 'Action Needed' } },
    { title: 'Categories', value: [...new Set(parts.map(p => p.category))].length, icon: Layers },
    { title: 'Active Vendors', value: vendors.length, icon: Truck }
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">Parts Inventory</h1>
            <p className="text-text-muted mt-1">Manage catalog, track stock, and update pricing.</p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button className="vps-button-secondary flex items-center gap-2 flex-1 sm:flex-none justify-center">
              <Download size={16} /> Export
            </button>
            <button 
              onClick={() => { setEditing(null); setForm({ name: '', description: '', category: '', price: '', stockQuantity: '', vendorId: '' }); setIsModalOpen(true); }}
              className="vps-button-primary flex items-center gap-2 flex-1 sm:flex-none justify-center"
            >
              <Plus size={16} /> New Part
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <StatCard key={i} {...stat} delay={i * 0.1} />
          ))}
        </div>

        {/* Inventory List */}
        <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white">Parts Catalog</h3>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input 
                type="text"
                placeholder="Search parts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="vps-input w-full pl-9 py-2 text-sm"
              />
            </div>
          </div>
          
          <DataTable 
            data={filtered} 
            columns={tableColumns} 
            isLoading={loading}
          />
        </div>
      </div>

      {/* Part Form Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editing ? "Edit Part Details" : "Register New Part"}
        maxWidth="max-w-xl"
      >
        <form onSubmit={savePart} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Part Name</label>
            <input 
              type="text"
              value={form.name}
              onChange={e => setForm({...form, name: e.target.value})}
              required
              className="vps-input w-full"
              placeholder="e.g. Brake Pads - Front"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Category</label>
              <input 
                type="text"
                value={form.category}
                onChange={e => setForm({...form, category: e.target.value})}
                required
                className="vps-input w-full"
                placeholder="e.g. Braking System"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Vendor</label>
              <select
                value={form.vendorId}
                onChange={e => setForm({...form, vendorId: e.target.value})}
                required
                className="vps-input w-full appearance-none"
              >
                <option value="">Select a vendor...</option>
                {vendors.map(v => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Unit Price (Rs)</label>
              <input 
                type="number"
                value={form.price}
                onChange={e => setForm({...form, price: e.target.value})}
                required
                min="0"
                step="0.01"
                className="vps-input w-full font-mono"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Initial Stock</label>
              <input 
                type="number"
                value={form.stockQuantity}
                onChange={e => setForm({...form, stockQuantity: e.target.value})}
                required
                min="0"
                className="vps-input w-full font-mono"
                placeholder="0"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4 mt-6 border-t border-border">
            <button 
              type="button" 
              onClick={() => setIsModalOpen(false)}
              className="vps-button-secondary flex-1"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="vps-button-primary flex-1 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                editing ? 'Save Changes' : 'Add to Inventory'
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
        title="Delete Part"
        message="Are you sure you want to permanently remove this part from inventory? This action cannot be undone."
        confirmText="Delete Part"
        isDanger={true}
      />
    </AdminLayout>
  );
}
