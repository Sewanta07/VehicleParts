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

  // Helper: resolve customer name from multiple possible API shapes
  const getCustomerName = (inv) =>
    inv.customer?.fullName ||
    inv.customerName ||
    inv.customer?.name ||
    inv.clientName ||
    'Unknown Customer';

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Credit Management</h1>
          <p className="text-muted-foreground mt-1">Track and manage customer credit payments</p>
        </div>

        <div className="flex gap-2">
          <button onClick={() => setFilter('unpaid')}
            className="px-4 py-2 rounded-lg text-sm font-bold transition-all border border-border"
            style={filter === 'unpaid' ? { background: '#ef4444', color: '#fff', borderColor: '#ef4444' } : {}}>
            Unpaid ({creditInvoices.filter(i=>!i.isPaid).length})
          </button>
          <button onClick={() => setFilter('paid')}
            className="px-4 py-2 rounded-lg text-sm font-bold transition-all border border-border"
            style={filter === 'paid' ? { background: '#10b981', color: '#fff', borderColor: '#10b981' } : {}}>
            Paid ({creditInvoices.filter(i=>i.isPaid).length})
          </button>
        </div>

        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          {loading ? <div className="p-12 text-center text-muted-foreground">Loading...</div>
          : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <CreditCard className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-foreground font-bold">No {filter} credit invoices</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Invoice</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Customer</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Amount</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Date</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Status</th>
                    {filter === 'unpaid' && <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(inv => (
                    <tr key={inv.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 text-sm font-mono font-bold" style={{ color: '#FF5A1F' }}>#{inv.id}</td>
                      <td className="px-6 py-4 text-sm font-bold text-foreground">{getCustomerName(inv)}</td>
                      <td className="px-6 py-4 text-sm font-bold text-foreground">Rs {Number(inv.finalAmount || inv.totalAmount || inv.amount || 0).toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{new Date(inv.date || inv.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4"><Badge variant={inv.isPaid?'success':'danger'}>{inv.isPaid?'Paid':'Unpaid'}</Badge></td>
                      {filter === 'unpaid' && <td className="px-6 py-4">
                        <button onClick={()=>handlePay(inv.id)} className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition-colors">
                          <CheckCircle className="w-4 h-4"/>
                        </button>
                      </td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
