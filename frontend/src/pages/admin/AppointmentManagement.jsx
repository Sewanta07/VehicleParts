import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle, XCircle, Clock, MessageSquare, Filter } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { getAllAppointments, updateAppointmentStatus, addAppointmentRemarks } from '../../services/api';
import Badge from '../../components/ui/Badge';

const statusColors = { Pending: 'warning', Approved: 'info', Completed: 'success', Rejected: 'danger', Cancelled: 'danger' };

export default function AppointmentManagement() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [remarksModal, setRemarksModal] = useState({ open: false, id: null, value: '' });

  const load = async () => {
    try { setLoading(true); const res = await getAllAppointments(); setAppointments(res.data || []); }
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
  const tabs = ['All', 'Pending', 'Approved', 'Completed', 'Cancelled'];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">Appointments</h1>
            <p className="text-text-muted mt-1">Manage all customer service appointments</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-surface-2 rounded-lg border border-border">
            <Filter className="w-4 h-4 text-brand" />
            <span className="text-xs font-bold text-text-muted">{filtered.length} total</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {tabs.map(t => (
            <button key={t} onClick={() => setFilter(t)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${filter === t ? 'bg-brand text-white shadow-glow' : 'bg-surface-2 text-text-muted hover:text-white border border-border'}`}>
              {t}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="bg-surface rounded-2xl border border-border overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-text-muted">Loading appointments...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Calendar className="w-12 h-12 text-text-dim mx-auto mb-3" />
              <p className="text-white font-bold">No appointments found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Customer</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Service</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Date & Time</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Notes</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-text-dim uppercase tracking-widest">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(a => (
                    <tr key={a.id} className="border-b border-border/50 hover:bg-surface-2/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-white">{a.customer?.fullName || 'Unknown'}</p>
                        <p className="text-xs text-text-muted">{a.customer?.phone || ''}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-white font-medium">{a.serviceType}</td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-white">{new Date(a.appointmentDate).toLocaleDateString()}</p>
                        <p className="text-xs text-text-muted">{a.timeSlot || 'No time set'}</p>
                      </td>
                      <td className="px-6 py-4"><Badge variant={statusColors[a.status] || 'default'}>{a.status}</Badge></td>
                      <td className="px-6 py-4 text-xs text-text-muted max-w-[200px] truncate">{a.remarks || a.notes || '—'}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          {a.status === 'Pending' && (
                            <>
                              <button onClick={() => handleStatus(a.id, 'Approved')} title="Approve" className="p-1.5 rounded-md bg-success/10 text-success hover:bg-success/20 transition-colors"><CheckCircle className="w-4 h-4" /></button>
                              <button onClick={() => handleStatus(a.id, 'Rejected')} title="Reject" className="p-1.5 rounded-md bg-danger/10 text-danger hover:bg-danger/20 transition-colors"><XCircle className="w-4 h-4" /></button>
                            </>
                          )}
                          {a.status === 'Approved' && (
                            <button onClick={() => handleStatus(a.id, 'Completed')} title="Complete" className="p-1.5 rounded-md bg-brand/10 text-brand hover:bg-brand/20 transition-colors"><CheckCircle className="w-4 h-4" /></button>
                          )}
                          <button onClick={() => setRemarksModal({ open: true, id: a.id, value: a.remarks || '' })} title="Add Remarks" className="p-1.5 rounded-md bg-info/10 text-info hover:bg-info/20 transition-colors"><MessageSquare className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Remarks Modal */}
      {remarksModal.open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-surface border border-border rounded-2xl p-6 w-full max-w-md shadow-modal animate-fade-in">
            <h3 className="text-lg font-bold text-white mb-4">Add Remarks</h3>
            <textarea value={remarksModal.value} onChange={e => setRemarksModal(p => ({ ...p, value: e.target.value }))}
              className="vps-input w-full h-32 resize-none" placeholder="Enter service remarks or notes..." />
            <div className="flex justify-end gap-3 mt-4">
              <button onClick={() => setRemarksModal({ open: false, id: null, value: '' })} className="vps-button-secondary">Cancel</button>
              <button onClick={handleRemarks} className="vps-button-primary">Save</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
