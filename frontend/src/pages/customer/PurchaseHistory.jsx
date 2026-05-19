import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Search, Download, Filter, Calendar, 
  Wallet, ShoppingBag, CheckCircle2, Clock, 
  ChevronRight, Printer, Package, AlertCircle,
  Wrench, Activity
} from 'lucide-react';
import CustomerLayout from '../../components/CustomerLayout';
import { getMyHistory, getMyPartRequests } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import { downloadCsv } from '../../utils/csv';

export default function PurchaseHistory() {
  const { user } = useAuth();
  const [records, setRecords] = useState({ invoices: [], appointments: [], partRequests: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('purchases');

  const load = async () => {
    setLoading(true);
    try {
      const res = await getMyHistory();
      const reqRes = await getMyPartRequests();
      setRecords({
        invoices: res.data?.invoices || [],
        appointments: res.data?.appointments || [],
        partRequests: reqRes.data || []
      });
    } catch (err) {
      setError('Failed to synchronize financial records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filteredInvoices = useMemo(() => {
    return (records.invoices || []).filter(inv => 
      inv.id.toString().includes(searchTerm) || 
      (inv.items || []).some(item => (item.part?.name || item.partName || '').toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [records.invoices, searchTerm]);

  const filteredAppointments = useMemo(() => {
    return (records.appointments || []).filter(app => 
      app.serviceType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.status.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [records.appointments, searchTerm]);

  const filteredPartRequests = useMemo(() => {
    return (records.partRequests || []).filter(req => 
      req.partName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.status.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [records.partRequests, searchTerm]);

  const handleExportCSV = () => {
    const dataToExport = activeTab === 'purchases' ? filteredInvoices : filteredAppointments;
    if (!dataToExport || dataToExport.length === 0) return;

    if (activeTab === 'purchases') {
      downloadCsv({
        filename: `${activeTab}-history.csv`,
        title: 'Customer Purchase History',
        metadata: [
          ['Generated At', new Date().toLocaleString()],
          ['Customer', user?.fullName || '']
        ],
        headers: ['Invoice ID', 'Date', 'Items', 'Total Amount', 'Status'],
        rows: dataToExport.map(row => [
          `INV-${row.id}`,
          new Date(row.date || row.createdAt).toLocaleDateString(),
          (row.items || []).map((item) => item.part?.name || item.partName || 'Component').join('; '),
          row.finalAmount || 0,
          row.isPaid ? 'Paid' : 'Pending'
        ])
      });
      return;
    }

    if (activeTab === 'services') {
      downloadCsv({
        filename: `${activeTab}-history.csv`,
        title: 'Customer Service History',
        metadata: [['Generated At', new Date().toLocaleString()]],
        headers: ['Appt ID', 'Date', 'Service Type', 'Status', 'Remarks'],
        rows: dataToExport.map(row => [
          `APT-${row.id}`,
          new Date(row.appointmentDate).toLocaleDateString(),
          row.serviceType,
          row.status,
          row.remarks || ''
        ])
      });
      return;
    }

    downloadCsv({
      filename: `${activeTab}-history.csv`,
      title: 'Customer Part Request History',
      metadata: [['Generated At', new Date().toLocaleString()]],
      headers: ['Req ID', 'Date', 'Part Name', 'Quantity', 'Status', 'Remarks'],
      rows: dataToExport.map(row => [
        `REQ-${row.id}`,
        new Date(row.requestDate || row.createdAt).toLocaleDateString(),
        row.partName,
        row.quantity,
        row.status,
        row.customerRemarks || ''
      ])
    });
  };

  const stats = [
    { 
      label: 'Total Orders', 
      value: records.invoices.length, 
      icon: ShoppingBag, 
      color: 'text-primary', 
      bg: 'bg-primary/10' 
    },
    { 
      label: 'Total Spent', 
      value: `Rs ${records.invoices.reduce((sum, inv) => sum + (inv.finalAmount || 0), 0).toLocaleString()}`, 
      icon: Wallet, 
      color: 'text-success', 
      bg: 'bg-success/10' 
    },
    { 
      label: 'Service Visits', 
      value: records.appointments.filter(a => a.status === 'Completed').length, 
      icon: Activity, 
      color: 'text-info', 
      bg: 'bg-info/10' 
    }
  ];

  const invoiceColumns = [
    {
      header: 'Invoice ID',
      accessorKey: 'id',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-primary">
            <FileText size={20} />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-foreground group-hover:text-primary transition-colors">#INV-{row.id}</span>
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest flex items-center gap-1">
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
          <p className="text-xs font-bold text-foreground truncate">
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
          <p className="text-sm font-mono font-bold text-foreground">Rs {Number(row.finalAmount || 0).toLocaleString()}</p>
        </div>
      )
    }
  ];

  const appointmentColumns = [
    {
      header: 'Service Type',
      accessorKey: 'serviceType',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-info">
            <Wrench size={20} />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-foreground">{row.serviceType}</span>
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest flex items-center gap-1">
              <Calendar size={10} />
              {new Date(row.appointmentDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}
            </span>
          </div>
        </div>
      )
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: (row) => (
        <Badge variant={
          row.status === 'Completed' ? 'success' : 
          row.status === 'Pending' ? 'warning' : 
          row.status === 'Approved' ? 'info' : 'danger'
        }>
          {row.status}
        </Badge>
      )
    },
    {
      header: 'Remarks',
      accessorKey: 'remarks',
      cell: (row) => <span className="text-xs text-muted-foreground italic">{row.remarks || 'No notes added'}</span>
    }
  ];

  const partRequestColumns = [
    {
      header: 'Part Name',
      accessorKey: 'partName',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-primary">
            <Package size={20} />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-foreground">{row.partName}</span>
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest flex items-center gap-1">
              <Calendar size={10} />
              {new Date(row.requestDate || row.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
            </span>
          </div>
        </div>
      )
    },
    {
      header: 'Quantity',
      accessorKey: 'quantity',
      cell: (row) => <span className="text-sm font-bold">{row.quantity}</span>
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: (row) => (
        <Badge variant={
          row.status === 'Completed' || row.status === 'Fulfilled' ? 'success' : 
          row.status === 'Pending' ? 'warning' : 
          row.status === 'Approved' ? 'info' : 'danger'
        }>
          {row.status}
        </Badge>
      )
    },
    {
      header: 'Remarks',
      accessorKey: 'customerRemarks',
      cell: (row) => <span className="text-xs text-muted-foreground italic">{row.customerRemarks || 'No notes added'}</span>
    }
  ];

  return (
    <CustomerLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-foreground">Activity History</h1>
          <div className="flex gap-2 bg-muted p-1 rounded-lg border border-border">
            <button 
              onClick={() => setActiveTab('purchases')}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${activeTab === 'purchases' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Purchases
            </button>
            <button 
              onClick={() => setActiveTab('services')}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${activeTab === 'services' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Services
            </button>
            <button 
              onClick={() => setActiveTab('requests')}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${activeTab === 'requests' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Part Requests
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.map((stat, i) => (
            <div key={i} className="bg-card p-6 rounded-lg border border-border">
              <p className="text-xs text-muted-foreground font-bold uppercase mb-1">{stat.label}</p>
              <p className="text-xl font-bold text-foreground">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-card rounded-lg border border-border overflow-hidden">
          <div className="p-4 border-b border-border flex justify-between items-center">
            <input 
              type="text"
              placeholder="Search records..."
              className="bg-muted border border-border rounded-lg px-4 py-2 text-sm text-foreground w-64 focus:outline-none focus:border-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button 
              onClick={handleExportCSV}
              className="flex items-center gap-2 text-xs font-bold text-primary hover:underline"
            >
              <Download size={14} /> Export CSV
            </button>
          </div>

          <DataTable 
            columns={activeTab === 'purchases' ? invoiceColumns : activeTab === 'services' ? appointmentColumns : partRequestColumns} 
            data={activeTab === 'purchases' ? filteredInvoices : activeTab === 'services' ? filteredAppointments : filteredPartRequests}
            isLoading={loading}
          />
        </div>
      </div>
    </CustomerLayout>
  );
}
