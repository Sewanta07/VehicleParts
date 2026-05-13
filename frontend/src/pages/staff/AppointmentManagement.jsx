import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle, XCircle, MessageSquare, Filter } from 'lucide-react';
import StaffLayout from '../../components/StaffLayout';
import { getAllAppointments, updateAppointmentStatus, addAppointmentRemarks } from '../../services/api';
import Badge from '../../components/ui/Badge';

const statusColors = { Pending: 'warning', Approved: 'info', Completed: 'success', Rejected: 'danger', Cancelled: 'danger' };

export default function StaffAppointmentManagement() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [remarksModal, setRemarksModal] = useState({ open: false, id: null, value: '' });

  const load = async () => {
    try { setLoading(true); const r = await getAllAppointments(); setAppointments(r.data || []); }
    catch { setAppointments([]); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleStatus = async (id, status) => {
    try { await updateAppointmentStatus(id, status); load(); } catch (e) { alert(e.response?.data?.message || 'Failed'); }
  };
  const handleRemarks = async () => {
    try { await addAppointmentRemarks(remarksModal.id, remarksModal.value); setRemarksModal({ open: false, id: null, value: '' }); load(); }
    catch (e) { alert(e.response?.data?.message || 'Failed'); }
  };

  const filtered = filter === 'All' ? appointments : appointments.filter(a => a.status === filter);
  const tabs = ['All', 'Pending', 'Approved', 'Completed'];

  return (
    <StaffLayout>
      <div className="space-y-6">
        <div><h1 className="text-3xl font-display font-bold text-white tracking-tight">Appointments</h1>
        <p className="text-text-muted mt-1">Manage customer service bookings</p></div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {tabs.map(t => (
            <button key={t} onClick={() => setFilter(t)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${filter === t ? 'bg-brand text-white shadow-glow' : 'bg-surface-2 text-text-muted hover:text-white border border-border'}`}>
              {t}
            </button>
          ))}
        </div>

        <div className="bg-surface rounded-2xl border border-border overflow-hidden">
          {loading ? <div className="p-12 text-center text-text-muted">Loading...</div>
          : filtered.length === 0 ? <div className="p-12 text-center"><Calendar className="w-12 h-12 text-text-dim mx-auto mb-3"/><p className="text-white font-bold">No appointments</p></div>
          : <div className="overflow-x-auto"><table className="w-full text-left"><thead><tr className="border-b border-border">
            <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Customer</th>
            <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Service</th>
            <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Date</th>
            <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Status</th>
            <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Actions</th>
          </tr></thead><tbody>{filtered.map(a => (
            <tr key={a.id} className="border-b border-border/50 hover:bg-surface-2/50">
              <td className="px-6 py-4"><p className="text-sm font-bold text-white">{a.customer?.fullName || 'Unknown'}</p></td>
              <td className="px-6 py-4 text-sm text-white">{a.serviceType}</td>
              <td className="px-6 py-4 text-sm text-text-muted">{new Date(a.appointmentDate).toLocaleDateString()}</td>
              <td className="px-6 py-4"><Badge variant={statusColors[a.status]}>{a.status}</Badge></td>
              <td className="px-6 py-4"><div className="flex gap-1.5">
                {a.status==='Pending' && <>
                  <button onClick={()=>handleStatus(a.id,'Approved')} className="p-1.5 rounded-md bg-success/10 text-success hover:bg-success/20"><CheckCircle className="w-4 h-4"/></button>
                  <button onClick={()=>handleStatus(a.id,'Rejected')} className="p-1.5 rounded-md bg-danger/10 text-danger hover:bg-danger/20"><XCircle className="w-4 h-4"/></button>
                </>}
                {a.status==='Approved' && <button onClick={()=>handleStatus(a.id,'Completed')} className="p-1.5 rounded-md bg-brand/10 text-brand hover:bg-brand/20"><CheckCircle className="w-4 h-4"/></button>}
                <button onClick={()=>setRemarksModal({open:true,id:a.id,value:a.remarks||''})} className="p-1.5 rounded-md bg-info/10 text-info hover:bg-info/20"><MessageSquare className="w-4 h-4"/></button>
              </div></td>
            </tr>))}</tbody></table></div>}
        </div>
      </div>
      {remarksModal.open && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
        <div className="bg-surface border border-border rounded-2xl p-6 w-full max-w-md shadow-modal">
          <h3 className="text-lg font-bold text-white mb-4">Add Remarks</h3>
          <textarea value={remarksModal.value} onChange={e=>setRemarksModal(p=>({...p,value:e.target.value}))} className="vps-input w-full h-32 resize-none" placeholder="Service notes..."/>
          <div className="flex justify-end gap-3 mt-4">
            <button onClick={()=>setRemarksModal({open:false,id:null,value:''})} className="vps-button-secondary">Cancel</button>
            <button onClick={handleRemarks} className="vps-button-primary">Save</button>
          </div>
        </div>
      </div>}
    </StaffLayout>
  );
}
