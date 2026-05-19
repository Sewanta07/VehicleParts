import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Plus, Trash2, Truck, Package, Clock, CheckCircle2, 
  AlertCircle, Search, TrendingDown, ShoppingBag, Calendar, X, PlusCircle, ShieldCheck, ChevronRight 
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { useNavigate } from 'react-router-dom';
import { createPurchaseInvoice, getParts, getPurchaseInvoices, getVendors } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import StatCard from '../../components/ui/StatCard';

const emptyItem = { partId: '', quantity: 1, unitPrice: 0 };

export default function PurchaseInvoices() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ vendorId: '', notes: '', items: [{ ...emptyItem }] });
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState({ message: '', type: '' });

  const load = async () => {
    setLoading(true);
    setFeedback({ message: '', type: '' });
    try {
      const [invoiceResult, vendorResult, partResult] = await Promise.all([
        getPurchaseInvoices(),
        getVendors(),
        getParts()
      ]);

      setInvoices(invoiceResult.data || []);
      setVendors(vendorResult.data || []);
      setParts(partResult.data || []);
    } catch (err) {
      setFeedback({ message: 'Failed to load procurement data.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const updateItem = (idx, patch) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    }));
  };

  const addItem = () => setForm((prev) => ({ ...prev, items: [...prev.items, { ...emptyItem }] }));
  
  const removeItem = (idx) => {
    if (form.items.length === 1) return;
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx)
    }));
  };

  const lineSubtotals = form.items.map((item) => Number(item.quantity || 0) * Number(item.unitPrice || 0));
  const total = useMemo(() => lineSubtotals.reduce((sum, x) => sum + x, 0), [lineSubtotals]);

  const onPartChange = (idx, partId) => {
    const selected = parts.find((p) => Number(p.id) === Number(partId));
    updateItem(idx, {
      partId,
      unitPrice: selected ? Number(selected.price) : 0
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ message: '', type: '' });
    try {
      const payload = {
        vendorId: Number(form.vendorId),
        notes: form.notes,
        items: form.items
          .filter((x) => x.partId && Number(x.quantity) > 0 && Number(x.unitPrice) > 0)
          .map((x) => ({
            partId: Number(x.partId),
            quantity: Number(x.quantity),
            unitCost: Number(x.unitPrice)
          }))
      };
      await createPurchaseInvoice(payload);
      setFeedback({ message: 'Purchase authorized and stock levels updated.', type: 'success' });
      setShowCreate(false);
      setForm({ vendorId: '', notes: '', items: [{ ...emptyItem }] });
      await load();
    } catch (err) {
      setFeedback({ message: err?.response?.data?.message || 'Failed to authorize purchase.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const filteredInvoices = invoices.filter(inv => 
    (inv?.id?.toString() || '').includes(search) || 
    (inv?.vendor?.name || inv?.vendorName || '').toLowerCase().includes(search.toLowerCase())
  );

  const tableColumns = [
    { 
      header: 'Reference', 
      accessorKey: 'id',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-muted-foreground">
            <ShoppingBag size={14} />
          </div>
          <span className="font-mono text-sm font-bold text-foreground">PUR-{row.id}</span>
        </div>
      ) 
    },
    { 
      header: 'Vendor Partner', 
      accessorKey: 'vendorName',
      cell: (row) => (
        <div className="flex flex-col">
          <span className="font-bold text-foreground">{row.vendor?.name || row.vendorName || 'Unspecified'}</span>
          <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest flex items-center gap-1 mt-0.5">
            <Truck size={10} /> Supplier
          </span>
        </div>
      ) 
    },
    { 
      header: 'Purchase Date', 
      accessorKey: 'date',
      cell: (row) => (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar size={14} />
          {new Date(row.purchaseDate || row.date || row.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
        </div>
      ) 
    },
    { 
      header: 'Volume', 
      accessorKey: 'items',
      cell: (row) => <Badge variant="secondary">{row.items?.length || 0} SKU Groups</Badge> 
    },
    { 
      header: 'Total Cost', 
      accessorKey: 'totalAmount',
      cell: (row) => (
        <span className="font-mono text-foreground font-bold">
          Rs {Number(row.totalAmount || 0).toLocaleString()}
        </span>
      ) 
    },
    {
      header: 'Status',
      id: 'status',
      cell: () => <Badge variant="success">Completed</Badge>
    }
  ];

  const parseSafe = (val) => {
    const p = parseFloat(val);
    return isNaN(p) ? 0 : p;
  };

  const stats = [
    { title: 'Total Procurement', value: invoices.reduce((s, i) => s + parseSafe(i.totalAmount ?? i.total ?? i.amount), 0), prefix: 'Rs ', icon: TrendingDown },
    { title: 'Stock Invoices', value: invoices.length, icon: FileText },
    { title: 'Active Suppliers', value: vendors.length, icon: Truck },
    { title: 'SKU Varieties', value: parts.length, icon: Package }
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground tracking-tight">Purchase Invoices</h1>
            <p className="text-muted-foreground mt-1">Manage vendor procurements and inbound stock.</p>
          </div>
          <button 
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 w-full sm:w-auto justify-center px-5 py-2.5 rounded-xl font-semibold text-white transition-all"
            style={{ background: '#FF5A1F' }}
          >
            <Plus size={18} /> Authorize Purchase
          </button>
        </div>

        {feedback.message && (
          <div className={`p-4 rounded-xl flex items-center gap-3 text-sm font-bold shadow-sm ${feedback.type === 'success' ? 'bg-success/10 text-success border border-success/20' : 'bg-danger/10 text-danger border border-danger/20'}`}>
            {feedback.type === 'success' ? <CheckCircle2 size={18} className="shrink-0" /> : <AlertCircle size={18} className="shrink-0" />}
            {feedback.message}
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <StatCard key={i} {...stat} delay={i * 0.1} />
          ))}
        </div>

        {/* Table Section */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
              Procurement History <Badge>{invoices.length}</Badge>
            </h3>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input 
                type="text"
                placeholder="Search history..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 py-2 text-sm bg-muted border border-border rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all outline-none text-foreground"
              />
            </div>
          </div>
          
          <DataTable 
            data={filteredInvoices} 
            columns={tableColumns} 
            isLoading={loading}
            onRowClick={(row) => navigate(`/admin/purchase-invoices/${row.id}`)}
          />
        </div>
      </div>

      {/* Creation Modal */}
      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Create Purchase Invoice"
        maxWidth="max-w-4xl"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-6">
          <div>
            <p className="text-sm text-text-muted">Record incoming stock from a supplier.</p>
          </div>
          <div className="text-right bg-muted px-4 py-2 rounded-xl border border-border">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Total Valuation</p>
            <p className="text-2xl font-mono font-bold leading-none" style={{ color: '#FF5A1F' }}>Rs {total.toLocaleString()}</p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-surface-2 p-4 rounded-xl border border-border">
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Supplier Entity</label>
              <div className="relative">
                <Truck className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                <select 
                  value={form.vendorId} 
                  onChange={(e) => setForm((prev) => ({ ...prev, vendorId: e.target.value }))} 
                  required
                  className="w-full pl-10 py-2.5 text-sm bg-card border border-border rounded-md focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none appearance-none"
                >
                  <option value="">Select global vendor...</option>
                  {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
                <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted rotate-90" size={14} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Logistical Notes</label>
              <div className="relative">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                <input 
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="e.g. Bulk order, fragile handling..."
                  className="w-full pl-10 py-2.5 text-sm bg-card border border-border rounded-md focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <h4 className="text-sm font-bold text-white uppercase tracking-widest">Parts List</h4>
              <Badge variant="secondary">{form.items.length} Groups</Badge>
            </div>

            <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-2">
              {form.items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end bg-card border border-border p-4 rounded-xl group">
                  <div className="md:col-span-5">
                    <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1.5">SKU Selection</label>
                    <div className="relative">
                      <Package className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={14} />
                      <select 
                        value={item.partId} 
                        onChange={(e) => onPartChange(idx, e.target.value)} 
                        required
                        className="w-full pl-9 py-2 text-xs bg-card border border-border rounded-md focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none appearance-none"
                      >
                        <option value="">Select SKU...</option>
                        {parts.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} (Cur: {p.stockQuantity})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1.5">Qty</label>
                    <input 
                      type="number" 
                      min={1} 
                      value={item.quantity} 
                      onChange={(e) => updateItem(idx, { quantity: Number(e.target.value) })} 
                      required
                      className="w-full py-2 text-xs font-mono text-center bg-card border border-border rounded-md focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1.5">Unit Cost</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-xs">Rs</span>
                      <input 
                        type="number" 
                        min={0.01} 
                        step="0.01" 
                        value={item.unitPrice} 
                        onChange={(e) => updateItem(idx, { unitPrice: Number(e.target.value) })} 
                        required
                        className="w-full pl-8 py-2 text-xs font-mono bg-card border border-border rounded-md focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                      />
                    </div>
                  </div>
                  <div className="md:col-span-2 pb-2">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Extended</p>
                    <p className="text-sm font-mono font-bold text-foreground leading-none">
                      Rs {lineSubtotals[idx].toLocaleString()}
                    </p>
                  </div>
                  <div className="md:col-span-1 flex justify-end pb-1">
                    <button 
                      type="button" 
                      onClick={() => removeItem(idx)} 
                      disabled={form.items.length === 1}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-danger/10 hover:text-danger disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-text-muted transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button 
              type="button" 
              onClick={addItem}
              className="w-full py-3 border-2 border-dashed border-border rounded-xl text-sm font-bold text-muted-foreground hover:text-orange-500 hover:border-orange-500/50 hover:bg-orange-500/5 transition-colors flex items-center justify-center gap-2"
            >
              <PlusCircle size={18} /> Append Line Item
            </button>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t border-border">
            <div className="flex items-center gap-2 text-xs font-bold text-text-muted uppercase tracking-wider">
              <ShieldCheck size={16} className="text-success" /> Authorized Stock Increment Operation
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <button 
                type="button" 
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 border border-border rounded-md text-foreground hover:bg-muted font-medium transition-all flex-1 sm:flex-none"
              >
                Abort
              </button>
              <button 
                type="submit" 
                disabled={saving || !form.vendorId || form.items.length === 0 || vendors.length === 0}
                className="px-4 py-2 rounded-xl font-medium transition-all flex-1 sm:flex-none flex items-center justify-center gap-2 text-white disabled:opacity-50"
                style={{ background: '#FF5A1F' }}
              >
                {saving ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Commit Procurement <CheckCircle2 size={18} /></>
                )}
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
