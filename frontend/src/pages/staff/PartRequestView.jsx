import React, { useEffect, useState } from 'react';
import { Package, MessageSquare } from 'lucide-react';
import StaffLayout from '../../components/StaffLayout';
import { getAllPartRequests, updatePartRequestStatus } from '../../services/api';
import Badge from '../../components/ui/Badge';

const statusColors = { Pending: 'warning', Ordered: 'info', Available: 'success', Rejected: 'danger' };

export default function StaffPartRequestView() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [modal, setModal] = useState({ open: false, id: null, status: '', notes: '' });

  const load = async () => {
    try { setLoading(true); const r = await getAllPartRequests(); setRequests(r.data || []); }
    catch { setRequests([]); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleUpdate = async () => {
    try { await updatePartRequestStatus(modal.id, { status: modal.status, adminNotes: modal.notes }); setModal({ open: false, id: null, status: '', notes: '' }); load(); }
    catch (e) { alert(e.response?.data?.message || 'Failed'); }
  };

  const filtered = filter === 'All' ? requests : requests.filter(r => r.status === filter);

  return (
    <StaffLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Part Requests</h1>
          <p className="text-muted-foreground mt-1">View and manage customer part requests</p>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {['All','Pending','Ordered','Available','Rejected'].map(t => (
            <button key={t} onClick={() => setFilter(t)}
              className="px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap border border-border"
              style={filter === t ? { background: '#3B82F6', color: '#fff', borderColor: '#3B82F6' } : {}}>
              {t}
            </button>
          ))}
        </div>

        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          {loading ? <div className="p-12 text-center text-muted-foreground">Loading...</div>
          : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Package className="w-12 h-12 text-muted-foreground mx-auto mb-3"/>
              <p className="text-foreground font-bold">No requests</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Customer</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Part</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Date</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(r => (
                    <tr key={r.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 text-sm font-bold text-foreground">{r.customerName || r.customer?.fullName || '—'}</td>
                      <td className="px-6 py-4 text-sm text-foreground">{r.partName}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{new Date(r.requestedAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4"><Badge variant={statusColors[r.status]}>{r.status}</Badge></td>
                      <td className="px-6 py-4">
                        <button onClick={()=>setModal({open:true,id:r.id,status:r.status,notes:r.adminNotes||''})}
                          className="p-1.5 rounded-md hover:opacity-80" style={{ background: 'rgba(59,130,246,0.1)', color: '#3B82F6' }}>
                          <MessageSquare className="w-4 h-4"/>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {modal.open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-foreground mb-4">Update Request</h3>
            <label className="block text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Status</label>
            <select value={modal.status} onChange={e=>setModal(p=>({...p,status:e.target.value}))}
              className="w-full mb-4 bg-muted border border-border rounded-xl px-3 py-2 text-sm text-foreground outline-none focus:border-blue-500">
              <option value="Pending">Pending</option>
              <option value="Ordered">Ordered</option>
              <option value="Available">Available</option>
              <option value="Rejected">Rejected</option>
            </select>
            <label className="block text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Notes</label>
            <textarea value={modal.notes} onChange={e=>setModal(p=>({...p,notes:e.target.value}))}
              className="w-full h-24 resize-none bg-muted border border-border rounded-xl px-3 py-2 text-sm text-foreground outline-none focus:border-blue-500" placeholder="Notes..."/>
            <div className="flex justify-end gap-3 mt-4">
              <button onClick={()=>setModal({open:false,id:null,status:'',notes:''})} className="px-4 py-2 rounded-xl border border-border text-foreground font-medium hover:bg-muted">Cancel</button>
              <button onClick={handleUpdate} className="px-4 py-2 rounded-xl text-white font-medium" style={{ background: '#3B82F6' }}>Update</button>
            </div>
          </div>
        </div>
      )}
    </StaffLayout>
  );
}
