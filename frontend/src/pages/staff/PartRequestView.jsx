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
        <div><h1 className="text-3xl font-display font-bold text-white tracking-tight">Part Requests</h1>
        <p className="text-text-muted mt-1">View and manage customer part requests</p></div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {['All','Pending','Ordered','Available','Rejected'].map(t => (
            <button key={t} onClick={() => setFilter(t)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${filter === t ? 'bg-brand text-white shadow-glow' : 'bg-surface-2 text-text-muted hover:text-white border border-border'}`}>{t}</button>
          ))}
        </div>

        <div className="bg-surface rounded-2xl border border-border overflow-hidden">
          {loading ? <div className="p-12 text-center text-text-muted">Loading...</div>
          : filtered.length === 0 ? <div className="p-12 text-center"><Package className="w-12 h-12 text-text-dim mx-auto mb-3"/><p className="text-white font-bold">No requests</p></div>
          : <div className="overflow-x-auto"><table className="w-full text-left"><thead><tr className="border-b border-border">
            <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Customer</th>
            <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Part</th>
            <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Date</th>
            <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Status</th>
            <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Action</th>
          </tr></thead><tbody>{filtered.map(r => (
            <tr key={r.id} className="border-b border-border/50 hover:bg-surface-2/50">
              <td className="px-6 py-4 text-sm font-bold text-white">{r.customerName}</td>
              <td className="px-6 py-4 text-sm text-white">{r.partName}</td>
              <td className="px-6 py-4 text-sm text-text-muted">{new Date(r.requestedAt).toLocaleDateString()}</td>
              <td className="px-6 py-4"><Badge variant={statusColors[r.status]}>{r.status}</Badge></td>
              <td className="px-6 py-4"><button onClick={()=>setModal({open:true,id:r.id,status:r.status,notes:r.adminNotes||''})} className="p-1.5 rounded-md bg-brand/10 text-brand hover:bg-brand/20"><MessageSquare className="w-4 h-4"/></button></td>
            </tr>))}</tbody></table></div>}
        </div>
      </div>
      {modal.open && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
        <div className="bg-surface border border-border rounded-2xl p-6 w-full max-w-md shadow-modal">
          <h3 className="text-lg font-bold text-white mb-4">Update Request</h3>
          <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Status</label>
          <select value={modal.status} onChange={e=>setModal(p=>({...p,status:e.target.value}))} className="vps-input w-full mb-4">
            <option value="Pending">Pending</option><option value="Ordered">Ordered</option><option value="Available">Available</option><option value="Rejected">Rejected</option>
          </select>
          <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Notes</label>
          <textarea value={modal.notes} onChange={e=>setModal(p=>({...p,notes:e.target.value}))} className="vps-input w-full h-24 resize-none" placeholder="Notes..."/>
          <div className="flex justify-end gap-3 mt-4">
            <button onClick={()=>setModal({open:false,id:null,status:'',notes:''})} className="vps-button-secondary">Cancel</button>
            <button onClick={handleUpdate} className="vps-button-primary">Update</button>
          </div>
        </div>
      </div>}
    </StaffLayout>
  );
}
