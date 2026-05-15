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
import Input from '../../components/ui/Input';

export default function Parts() {
  const { user } = useAuth();
  const [parts, setParts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [partToDelete, setPartToDelete] = useState(null);
  
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', category: '', price: '', unitCost: '', stockQuantity: '', vendorId: '' });
  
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
      unitCost: Number(form.unitCost) || Number(form.price) * 0.7, // Default unit cost if not provided
      stockQuantity: Number(form.stockQuantity),
      vendorId: Number(form.vendorId)
    };
    try {
      setLoading(true);
      if (editing) await updatePart(editing, payload);
      else await createPart(payload);
      
      setForm({ name: '', description: '', category: '', price: '', unitCost: '', stockQuantity: '', vendorId: '' });
      setEditing(null);
      setIsModalOpen(false);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save part. Please check your inputs.');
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
      unitCost: p.unitCost || '',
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
      setError('Failed to remove item.');
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!filtered || filtered.length === 0) return;
    const headers = ['ID', 'Name', 'Category', 'Price', 'Stock', 'Vendor'];
    const csvRows = [headers.join(',')];
    filtered.forEach(p => {
      const vendorName = vendors.find(v => v.id === p.vendorId)?.name || 'Unknown';
      csvRows.push([p.id, `"${p.name}"`, `"${p.category}"`, p.price, p.stockQuantity, `"${vendorName}"`].join(','));
    });
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'inventory-parts.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const tableColumns = [
    { 
      header: 'Part Details', 
      accessorKey: 'name',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-muted border border-border flex items-center justify-center text-muted-foreground">
            <Settings size={20} />
          </div>
          <div>
            <p className="font-bold text-foreground leading-tight">{row.name}</p>
            <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-0.5">{row.category}</p>
          </div>
        </div>
      ) 
    },
    { 
      header: 'Unit Price', 
      accessorKey: 'price',
      cell: (row) => <span className="font-mono text-foreground font-bold">Rs {Number(row.price).toLocaleString()}</span> 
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
        <div className="flex items-center gap-2 text-muted-foreground">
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
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            title="Edit Part"
          >
            <Edit3 size={16} />
          </button>
          <button 
            onClick={() => confirmDelete(row.id)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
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
            <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Parts Inventory</h1>
            <p className="text-muted-foreground mt-1">Manage catalog, track stock, and update pricing.</p>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <button 
              onClick={handleExportCSV}
              className="btn-primary flex items-center gap-2 py-2"
            >
              <Download size={16} /> Export
            </button>
            <button 
              onClick={() => {
                setEditing(null);
                setForm({ name: '', description: '', category: '', price: '', stockQuantity: '', vendorId: '' });
                setIsModalOpen(true);
              }}
              className="btn-primary flex items-center gap-2 py-2"
            >
              <Plus size={16} /> Add Part
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <StatCard key={i} {...stat} delay={i * 0.1} />
          ))}
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-3">
            <AlertCircle size={20} className="shrink-0" />
            <p className="text-sm font-bold">{error}</p>
          </div>
        )}

        {/* Inventory List */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-foreground">Parts Catalog</h3>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="text"
                placeholder="Search parts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 py-2 text-sm bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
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
          <Input 
            label="Part Name"
            value={form.name}
            onChange={e => setForm({...form, name: e.target.value})}
            required
            placeholder="e.g. Brake Pads - Front"
          />

          <Input 
            label="Description"
            value={form.description}
            onChange={e => setForm({...form, description: e.target.value})}
            placeholder="Part description..."
          />

          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Category"
              value={form.category}
              onChange={e => setForm({...form, category: e.target.value})}
              required
              placeholder="e.g. Braking System"
            />
            <div>
              <label className="block text-sm font-semibold text-muted-foreground mb-1.5 ml-1">Vendor</label>
              <select
                value={form.vendorId}
                onChange={e => setForm({...form, vendorId: e.target.value})}
                required
                className="w-full bg-card border border-border outline-none rounded-md text-sm px-4 py-3 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-muted-foreground/30 transition-all duration-300"
              >
                <option value="">Select a vendor...</option>
                {vendors.map(v => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">

            <Input 
              label="Selling Price (Rs)"
              type="number"
              value={form.price}
              onChange={e => setForm({...form, price: e.target.value})}
              required
              min="0"
              step="0.01"
              placeholder="0.00"
            />
            <Input 
              label="Unit Cost (Rs)"
              type="number"
              value={form.unitCost}
              onChange={e => setForm({...form, unitCost: e.target.value})}
              required
              min="0"
              step="0.01"
              placeholder="0.00"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Initial Stock"
              type="number"
              value={form.stockQuantity}
              onChange={e => setForm({...form, stockQuantity: e.target.value})}
              required
              min="0"
              placeholder="0"
            />
          </div>

          <div className="flex gap-3 pt-4 mt-6 border-t border-border">
            <button 
              type="button" 
              onClick={() => setIsModalOpen(false)}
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
