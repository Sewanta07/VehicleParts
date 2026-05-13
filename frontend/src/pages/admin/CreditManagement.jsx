import React, { useEffect, useState } from 'react';
import { CreditCard, CheckCircle } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { getInvoices, markInvoicePaid } from '../../services/api';
import Badge from '../../components/ui/Badge';

export default function CreditManagement() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('unpaid');

  const load = async () => {
    try { setLoading(true); const r = await getInvoices(); setInvoices(r.data || []); }
    catch { setInvoices([]); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handlePay = async (id) => {
    if (!confirm('Mark this invoice as paid?')) return;
    try { await markInvoicePaid(id); load(); } catch { alert('Failed'); }
  };

  const creditInvoices = invoices.filter(i => i.isCredit);
  const filtered = filter === 'unpaid' ? creditInvoices.filter(i => !i.isPaid) : creditInvoices.filter(i => i.isPaid);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Credit Management</h1>
          <p className="text-text-muted mt-1">Track and manage customer credit payments</p>
        </div>

        <div className="flex gap-2">
          <button onClick={() => setFilter('unpaid')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filter==='unpaid'?'bg-danger text-white':'bg-surface-2 text-text-muted border border-border'}`}>
            Unpaid ({creditInvoices.filter(i=>!i.isPaid).length})
          </button>
          <button onClick={() => setFilter('paid')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filter==='paid'?'bg-success text-white':'bg-surface-2 text-text-muted border border-border'}`}>
            Paid ({creditInvoices.filter(i=>i.isPaid).length})
          </button>
        </div>

        <div className="bg-surface rounded-2xl border border-border overflow-hidden">
          {loading ? <div className="p-12 text-center text-text-muted">Loading...</div>
          : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <CreditCard className="w-12 h-12 text-text-dim mx-auto mb-3" />
              <p className="text-white font-bold">No {filter} credit invoices</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead><tr className="border-b border-border">
                  <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Invoice</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Customer</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Amount</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Date</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Status</th>
                  {filter === 'unpaid' && <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Action</th>}
                </tr></thead>
                <tbody>{filtered.map(inv => (
                  <tr key={inv.id} className="border-b border-border/50 hover:bg-surface-2/50">
                    <td className="px-6 py-4 text-sm font-mono font-bold text-brand">#{inv.id}</td>
                    <td className="px-6 py-4 text-sm font-bold text-white">{inv.customer?.fullName || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm font-bold text-white">Rs {Number(inv.finalAmount||0).toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm text-text-muted">{new Date(inv.date||inv.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4"><Badge variant={inv.isPaid?'success':'danger'}>{inv.isPaid?'Paid':'Unpaid'}</Badge></td>
                    {filter === 'unpaid' && <td className="px-6 py-4">
                      <button onClick={()=>handlePay(inv.id)} className="p-1.5 rounded-md bg-success/10 text-success hover:bg-success/20">
                        <CheckCircle className="w-4 h-4"/>
                      </button>
                    </td>}
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
