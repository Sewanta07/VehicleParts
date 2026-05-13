import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Search, Download, Filter, Calendar, 
  Wallet, ShoppingBag, CheckCircle2, Clock, 
  ChevronRight, Printer, ArrowUpRight, TrendingUp, 
  CreditCard, Package, AlertCircle
} from 'lucide-react';
import CustomerLayout from '../../components/CustomerLayout';
import { getMyHistory } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';

export default function PurchaseHistory() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await getMyHistory();
      setInvoices(res.data.invoices || res.data || []);
    } catch (err) {
      setError('Failed to synchronize financial records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => 
      inv.id.toString().includes(searchTerm) || 
      (inv.items || []).some(item => (item.part?.name || item.partName || '').toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [invoices, searchTerm]);

  const handleExportCSV = () => {
    if (!filteredInvoices || filteredInvoices.length === 0) return;
    
    const headers = ['Invoice ID', 'Date', 'Items', 'Total Amount', 'Status'];
    const csvRows = [headers.join(',')];
    
    filteredInvoices.forEach(row => {
      const id = row.id;
      const date = new Date(row.date || row.createdAt).toLocaleDateString();
      const items = (row.items || []).map((item) => item.part?.name || item.partName || 'Component').join('; ');
      const amount = row.finalAmount || 0;
      const status = row.isPaid ? 'Paid' : 'Pending';
      
      csvRows.push([id, `"${date}"`, `"${items}"`, amount, status].join(','));
    });
    
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'purchase-history.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const stats = [
    { 
      label: 'Total Orders', 
      value: invoices.length, 
      icon: ShoppingBag, 
      color: 'text-brand', 
      bg: 'bg-brand/10' 
    },
    { 
      label: 'Total Spent', 
      value: `Rs ${invoices.reduce((sum, inv) => sum + (inv.finalAmount || 0), 0).toLocaleString()}`, 
      icon: Wallet, 
      color: 'text-success', 
      bg: 'bg-success/10' 
    },
    { 
      label: 'Pending Invoices', 
      value: invoices.filter(i => !i.isPaid).length, 
      icon: CreditCard, 
      color: 'text-warning', 
      bg: 'bg-warning/10' 
    }
  ];

  const columns = [
    {
      header: 'Invoice ID',
      accessorKey: 'id',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-surface-2 flex items-center justify-center text-brand">
            <FileText size={20} />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-white group-hover:text-brand transition-colors">#INV-{row.id}</span>
            <span className="text-[10px] text-text-muted font-bold uppercase tracking-widest flex items-center gap-1">
              <Calendar size={10} />
              {new Date(row.date || row.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
            </span>
          </div>
        </div>
      )
    },
    {
      header: 'Items',
      accessorKey: 'items',
      cell: (row) => (
        <div className="max-w-[200px] space-y-1">
          <p className="text-xs font-bold text-white truncate">
            {(row.items || []).map((item) => item.part?.name || item.partName || 'Component').join(', ')}
          </p>
          <div className="flex items-center gap-1.5 mt-1">
            <Badge variant="secondary" size="sm" className="text-[9px] px-1.5 h-4">
              {(row.items || []).length} SKU{(row.items || []).length !== 1 ? 's' : ''}
            </Badge>
          </div>
        </div>
      )
    },
    {
      header: 'Payment Status',
      accessorKey: 'isPaid',
      cell: (row) => (
        <div className="flex items-center gap-2">
          {row.isPaid ? (
            <div className="flex items-center gap-2 text-success font-bold text-[10px] uppercase tracking-widest">
              <CheckCircle2 size={14} /> Paid
            </div>
          ) : (
            <div className="flex items-center gap-2 text-warning font-bold text-[10px] uppercase tracking-widest">
              <Clock size={14} /> Awaiting
            </div>
          )}
        </div>
      )
    },
    {
      header: 'Total Amount',
      accessorKey: 'finalAmount',
      cell: (row) => (
        <div className="text-right">
          <p className="text-sm font-mono font-bold text-white">Rs {Number(row.finalAmount || 0).toLocaleString()}</p>
        </div>
      )
    },
    {
      header: '',
      id: 'actions',
      cell: (row) => (
        <div className="flex justify-end gap-2">
          <button className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-brand/10 hover:text-brand transition-colors">
            <Printer size={16} />
          </button>
          <button className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-surface-2 hover:text-white transition-colors">
            <ChevronRight size={16} />
          </button>
        </div>
      )
    }
  ];

  return (
    <CustomerLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Purchase History</h1>
          <p className="text-text-muted mt-1">View all your past orders and service records.</p>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm flex items-center gap-6 group hover:border-brand/30 transition-all">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform shrink-0`}>
                  <stat.icon size={28} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">{stat.label}</p>
                  <h3 className="text-2xl font-mono font-bold text-white tracking-tight">{stat.value}</h3>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-brand transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search by invoice ID or component name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="vps-input w-full pl-12"
            />
          </div>
          <div className="flex items-center gap-3">
            <button className="vps-button-secondary flex items-center gap-2 h-[42px]" onClick={() => setSearchTerm('')}>
              <Filter size={16} /> Clear Filters
            </button>
            <button className="vps-button-primary flex items-center gap-2 h-[42px]" onClick={handleExportCSV}>
              <Download size={16} /> Export CSV
            </button>
          </div>
        </div>

        {/* Ledger Table */}
        <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="p-6 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-2 border border-border flex items-center justify-center text-text-muted">
                <FileText size={20} />
              </div>
              <div>
                <h4 className="text-lg font-bold text-white tracking-tight">Orders List</h4>
                <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-0.5">View all your past orders</p>
              </div>
            </div>
            <Badge variant="secondary">{filteredInvoices.length} Transactions</Badge>
          </div>

          <div className="p-6 min-h-[400px]">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="w-10 h-10 border-4 border-brand/20 border-t-brand rounded-full animate-spin" />
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <div className="w-16 h-16 bg-danger/10 text-danger rounded-2xl flex items-center justify-center mb-4">
                  <AlertCircle size={32} />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Synchronization Fault</h3>
                <p className="text-sm text-text-muted mb-6">{error}</p>
                <button onClick={load} className="vps-button-secondary">Retry Connection</button>
              </div>
            ) : filteredInvoices.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <div className="w-16 h-16 bg-surface-2 text-text-muted rounded-2xl flex items-center justify-center mb-4">
                  <Package size={32} />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">No Records Identified</h3>
                <p className="text-sm text-text-muted">Try adjusting your search parameters.</p>
              </div>
            ) : (
              <DataTable 
                columns={columns} 
                data={filteredInvoices} 
                isLoading={loading}
              />
            )}
          </div>
        </div>

      </div>
    </CustomerLayout>
  );
}
