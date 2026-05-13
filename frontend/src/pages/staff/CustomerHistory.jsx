import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, Phone, Car, Receipt, History, Plus, 
  MailCheck, AlertCircle, ChevronRight, TrendingUp, Clock 
} from 'lucide-react';
import StaffLayout from '../../components/StaffLayout';
import { getCustomerHistory, sendInvoiceEmail } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import AvatarCircle from '../../components/ui/AvatarCircle';

export default function CustomerHistory() {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [emailStatus, setEmailStatus] = useState({ id: null, loading: false, message: '', type: '' });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await getCustomerHistory(id);
        setData(res.data);
      } catch (err) {
        setError('Failed to load customer data.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleSendEmail = async (invoiceId) => {
    setEmailStatus({ id: invoiceId, loading: true, message: '', type: '' });
    try {
      const res = await sendInvoiceEmail(invoiceId);
      setEmailStatus({ 
        id: invoiceId, 
        loading: false, 
        message: res?.data?.message || 'Email sent successfully.', 
        type: 'success' 
      });
      setTimeout(() => setEmailStatus({ id: null, loading: false, message: '', type: '' }), 4000);
    } catch (err) {
      setEmailStatus({ 
        id: invoiceId, 
        loading: false, 
        message: err.response?.data?.message || 'Mail server error.', 
        type: 'error' 
      });
    }
  };

  if (loading) {
    return (
      <StaffLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Clock className="animate-spin text-brand" size={32} />
        </div>
      </StaffLayout>
    );
  }
  
  if (error || !data?.customer) {
    return (
      <StaffLayout>
        <div className="text-center py-20">
          <div className="w-20 h-20 bg-danger/10 rounded-full flex items-center justify-center mx-auto mb-6 text-danger">
            <AlertCircle size={40} />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">{error || 'Customer Not Found'}</h2>
          <button className="vps-button-secondary mt-4" onClick={() => navigate(-1)}>Go Back</button>
        </div>
      </StaffLayout>
    );
  }

  const { customer, vehicles = [], invoices = [] } = data;
  const totalSpent = invoices.reduce((s, i) => s + i.finalAmount, 0);

  const tableColumns = [
    { 
      header: 'Invoice', 
      accessorKey: 'id',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Receipt size={14} className="text-brand" />
          <span className="font-mono text-xs font-bold text-white">#{row.id}</span>
        </div>
      ) 
    },
    { 
      header: 'Date', 
      accessorKey: 'date',
      cell: (row) => (
        <div className="text-xs text-text-muted font-medium">
          {new Date(row.date || row.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
      ) 
    },
    { 
      header: 'Purchased Items', 
      accessorKey: 'items',
      cell: (row) => (
        <div className="max-w-[200px] truncate text-xs font-bold text-white">
          {(row.items || []).map((item) => `${item.part?.name || item.partName || item.partId}`).join(', ')}
        </div>
      ) 
    },
    { 
      header: 'Total Amount', 
      accessorKey: 'finalAmount',
      cell: (row) => <span className="font-mono font-bold text-brand">Rs {row.finalAmount?.toLocaleString()}</span> 
    },
    { 
      header: 'Status', 
      accessorKey: 'isPaid',
      cell: (row) => <Badge variant={row.isPaid ? 'success' : 'warning'}>{row.isPaid ? 'Paid' : 'Pending'}</Badge> 
    },
    { 
      header: 'Action', 
      id: 'actions',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <button 
            className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-surface-2 hover:text-white transition-colors disabled:opacity-50"
            disabled={emailStatus.id === row.id && emailStatus.loading}
            onClick={() => handleSendEmail(row.id)}
            title="Email Receipt"
          >
            {emailStatus.id === row.id && emailStatus.loading ? (
              <Clock size={16} className="animate-spin text-brand" />
            ) : (
              <Mail size={16} />
            )}
          </button>
          <button 
            className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:bg-surface-2 hover:text-white transition-colors"
            onClick={() => navigate(`/staff/invoice/${row.id}`)}
            title="View Details"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      ) 
    }
  ];

  return (
    <StaffLayout>
      <div className="space-y-8">
        
        {/* Header Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="md:col-span-2 p-6 flex flex-col justify-center bg-surface-2 border border-border">
            <div className="flex items-center gap-5">
              <AvatarCircle name={customer.fullName} size="xl" className="bg-brand text-white border-2 border-surface" />
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-white leading-tight">{customer.fullName}</h2>
                <div className="flex flex-wrap gap-x-4 gap-y-2 mt-2">
                  <span className="flex items-center gap-1.5 text-[10px] text-text-muted font-bold uppercase tracking-wider">
                    <Mail size={12} className="text-brand" /> {customer.email}
                  </span>
                  <span className="flex items-center gap-1.5 text-[10px] text-text-muted font-bold uppercase tracking-wider">
                    <Phone size={12} className="text-brand" /> {customer.phone}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6 flex flex-col justify-center bg-surface-2 border border-border">
            <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest leading-none mb-2">Total Spent</p>
            <p className="text-2xl font-mono font-bold text-white">Rs {totalSpent.toLocaleString()}</p>
            <div className="flex items-center gap-1 mt-2 text-success">
              <TrendingUp size={12} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Lifetime spend</span>
            </div>
          </Card>

          <Card className="p-6 flex flex-col justify-center bg-surface-2 border border-border">
            <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest leading-none mb-2">Total Visits</p>
            <p className="text-2xl font-mono font-bold text-white">{invoices.length}</p>
            <div className="flex items-center gap-1 mt-2 text-brand">
              <History size={12} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Transactions</span>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main History Table */}
          <div className="lg:col-span-2">
            <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold text-white">Order History</h3>
                  <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-0.5">Full purchase documentation</p>
                </div>
              </div>

              <DataTable 
                columns={tableColumns} 
                data={invoices}
                isLoading={false}
              />
            </div>
          </div>

          {/* Sidebar: Vehicles & Actions */}
          <div className="space-y-6">
            <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold text-white">Vehicles</h3>
                  <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-0.5">Linked profiles</p>
                </div>
              </div>

              <div className="space-y-4">
                {vehicles.map((v, i) => (
                  <div key={i} className="flex items-center gap-3 bg-surface-2 p-3 rounded-xl border border-border">
                    <div className="p-2 rounded-lg bg-brand/10 text-brand">
                      <Car size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white truncate">{v.make} {v.model}</p>
                      <p className="text-[10px] font-bold text-text-muted">{v.year}</p>
                    </div>
                    <Badge variant="secondary" className="font-mono text-xs">{v.vehicleNumber}</Badge>
                  </div>
                ))}
                {vehicles.length === 0 && (
                  <div className="text-center py-4 bg-surface-2 rounded-xl border border-border">
                    <p className="text-xs text-text-muted italic">No vehicles linked.</p>
                  </div>
                )}
                <button className="w-full py-2 border-2 border-dashed border-border rounded-xl text-xs font-bold text-text-muted hover:text-brand hover:border-brand/50 hover:bg-brand/5 transition-colors flex items-center justify-center gap-2">
                  <Plus size={16} /> Link New Vehicle
                </button>
              </div>
            </div>

            <div className="bg-brand/5 border border-brand/20 p-6 rounded-2xl">
              <h4 className="text-[10px] font-bold text-brand uppercase tracking-widest mb-4">Quick Actions</h4>
              <div className="space-y-3">
                <button 
                  className="vps-button-primary w-full justify-center flex items-center gap-2"
                  onClick={() => navigate('/staff/create-invoice')}
                >
                  <Receipt size={16} /> Create Invoice
                </button>
                <button 
                  className="vps-button-secondary w-full justify-center flex items-center gap-2"
                >
                  <Mail size={16} /> Contact Client
                </button>
              </div>
            </div>

            <AnimatePresence>
              {emailStatus.message && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className={`p-4 rounded-xl flex items-center gap-3 text-xs font-bold ${emailStatus.type === 'success' ? 'bg-success/10 text-success border border-success/20' : 'bg-danger/10 text-danger border border-danger/20'}`}
                >
                  {emailStatus.type === 'success' ? <MailCheck size={16} className="shrink-0" /> : <AlertCircle size={16} className="shrink-0" />}
                  {emailStatus.message}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </StaffLayout>
  );
}
