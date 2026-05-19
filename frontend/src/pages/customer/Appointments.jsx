import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, Clock, Wrench, AlertCircle, CheckCircle2, 
  XCircle, ChevronRight, FileText, CalendarPlus, History, Info
} from 'lucide-react';
import CustomerLayout from '../../components/CustomerLayout';
import { bookAppointment, cancelAppointment, getMyAppointments } from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import ConfirmDialog from '../../components/ui/ConfirmDialog';

const initialForm = {
  appointmentDate: '',
  serviceType: '',
  notes: ''
};

export default function CustomerAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const [feedback, setFeedback] = useState({ message: '', type: '' });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [pendingCancelId, setPendingCancelId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getMyAppointments();
      setAppointments(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCancelClick = (id) => {
    setPendingCancelId(id);
    setDialogOpen(true);
  };

  const confirmCancel = async () => {
    if (!pendingCancelId) return;
    setDialogOpen(false);
    setCancellingId(pendingCancelId);
    setFeedback({ message: '', type: '' });
    try {
      await cancelAppointment(pendingCancelId);
      setFeedback({ message: 'Appointment successfully revoked.', type: 'success' });
      await load();
    } catch (err) {
      setFeedback({ message: err?.response?.data?.message || 'Cancellation failed.', type: 'error' });
    } finally {
      setCancellingId(null);
      setPendingCancelId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ message: '', type: '' });
    try {
      const localDate = new Date(form.appointmentDate);
      if (Number.isNaN(localDate.getTime())) {
        throw new Error('Please specify a valid chronological timestamp.');
      }
      await bookAppointment({
        appointmentDate: localDate.toISOString(),
        serviceType: form.serviceType.trim(),
        notes: form.notes.trim()
      });
      setForm(initialForm);
      setFeedback({ message: 'Appointment confirmed. Our team is ready.', type: 'success' });
      await load();
    } catch (err) {
      setFeedback({ message: err?.response?.data?.message || err?.message || 'Booking failed.', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending': return <Badge variant="warning">Pending</Badge>;
      case 'Approved': return <Badge variant="info">Approved</Badge>;
      case 'Completed': return <Badge variant="success">Completed</Badge>;
      case 'Cancelled': return <Badge variant="danger">Cancelled</Badge>;
      case 'Rejected': return <Badge variant="danger">Rejected</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <CustomerLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Book Appointment</h1>
          <p className="text-muted-foreground mt-1">Book a service and see your past visits.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Booking Form */}
          <div className="lg:col-span-4">
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm sticky top-24">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-foreground">Request Service</h3>
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Appointment Details</p>
              </div>

              <AnimatePresence>
                {feedback.message && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`mb-6 p-4 rounded-xl flex items-center gap-3 text-sm font-bold ${feedback.type === 'success' ? 'bg-success/10 text-success border border-success/20' : 'bg-danger/10 text-danger border border-danger/20'}`}
                  >
                    {feedback.type === 'success' ? <CheckCircle2 size={18} className="shrink-0" /> : <AlertCircle size={18} className="shrink-0" />}
                    {feedback.message}
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Date and Time</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                    <input 
                      type="datetime-local"
                      required
                      value={form.appointmentDate}
                      onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })}
                      className="w-full bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary rounded-md pl-10 py-2.5"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Type of Service</label>
                  <div className="relative">
                    <Wrench className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                    <select 
                      value={form.serviceType}
                      onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
                      required
                      className="w-full bg-background border border-border text-foreground focus:outline-none focus:border-primary rounded-md pl-10 py-2.5 appearance-none"
                    >
                      <option value="">Select a service...</option>
                      <option value="Oil Change">Lubrication & Oil Service</option>
                      <option value="Brake Service">Brake System Inspection</option>
                      <option value="Wheel Alignment">Precision Wheel Alignment</option>
                      <option value="General Maintenance">Full Diagnostic Maintenance</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Additional Notes</label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 text-muted-foreground" size={16} />
                    <textarea
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      placeholder="e.g. Strange noise in front suspension..."
                      className="w-full bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary rounded-md pl-10 min-h-[100px] py-2.5 resize-none"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button 
                    type="submit" 
                    disabled={submitting}
                    className="btn-primary w-full justify-center flex items-center gap-2"
                  >
                    {submitting ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <><CalendarPlus size={16} /> Confirm Booking</>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Appointment History */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-muted-foreground">
                    <History size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground">My Appointments</h3>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Past and upcoming visits</p>
                  </div>
                </div>
                <Badge variant="secondary">{appointments.length} Records</Badge>
              </div>

              <div className="space-y-4">
                {loading ? (
                  <div className="py-24 flex justify-center">
                    <div className="w-10 h-10 border-4 border-brand/20 border-t-brand rounded-full animate-spin" />
                  </div>
                ) : appointments.length === 0 ? (
                  <div className="py-16 text-center bg-muted rounded-xl border border-dashed border-border">
                    <div className="w-16 h-16 bg-card border border-border rounded-2xl flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                      <Calendar size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-foreground mb-1">No Appointments Scheduled</h3>
                    <p className="text-sm text-muted-foreground">Your vehicle care history is currently empty.</p>
                  </div>
                ) : (
                  <div className="space-y-4 pr-2 max-h-[600px] overflow-y-auto">
                    <AnimatePresence mode="popLayout">
                      {appointments.map((a, idx) => (
                        <motion.div
                          key={a.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: Math.min(idx * 0.05, 0.3) }}
                          className="flex flex-col sm:flex-row bg-muted rounded-xl border border-border overflow-hidden hover:border-primary/30 transition-colors group"
                        >
                          <div className={`w-full sm:w-1.5 transition-colors ${a.status === 'Completed' ? 'bg-success' : a.status === 'Cancelled' || a.status === 'Rejected' ? 'bg-danger' : a.status === 'Approved' ? 'bg-info' : 'bg-primary'}`} />
                          
                          <div className="flex-1 p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5">
                            <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ${a.status === 'Completed' ? 'bg-success/10 text-success' : a.status === 'Cancelled' || a.status === 'Rejected' ? 'bg-danger/10 text-danger' : a.status === 'Approved' ? 'bg-info/10 text-info' : 'bg-primary/10 text-primary'}`}>
                              <Wrench size={24} />
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-3 mb-1.5">
                                <h4 className="text-base font-bold text-foreground truncate">{a.serviceType}</h4>
                                {getStatusBadge(a.status)}
                              </div>
                              <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-muted-foreground">
                                <span className="flex items-center gap-1.5">
                                  <Calendar size={14} className={a.status === 'Scheduled' ? 'text-primary' : 'text-muted-foreground'} /> 
                                  {new Date(a.appointmentDate).toLocaleDateString(undefined, { dateStyle: 'long' })}
                                </span>
                                <span className="flex items-center gap-1.5">
                                  <Clock size={14} className={a.status === 'Scheduled' ? 'text-primary' : 'text-muted-foreground'} /> 
                                  {new Date(a.appointmentDate).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              {a.notes && (
                                <div className="mt-3 p-3 rounded-lg bg-card border border-border text-xs text-muted-foreground flex items-start gap-2 italic">
                                  <Info size={14} className="mt-0.5 shrink-0" />
                                  "{a.notes}"
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-3 w-full sm:w-auto shrink-0 mt-4 sm:mt-0">
                              {(a.status === 'Pending' || a.status === 'Approved') && (
                                <button 
                                  onClick={() => handleCancelClick(a.id)}
                                  disabled={cancellingId === a.id}
                                  className="w-full sm:w-auto px-4 py-2 rounded-lg bg-danger/10 text-danger hover:bg-danger/20 border border-danger/20 text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                                >
                                  {cancellingId === a.id ? (
                                    <div className="w-4 h-4 border-2 border-danger/30 border-t-danger rounded-full animate-spin" />
                                  ) : (
                                    <><XCircle size={14} /> Cancel</>
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <ConfirmDialog
        isOpen={dialogOpen}
        title="Cancel Appointment"
        message="Are you sure you wish to cancel this appointment? This action cannot be undone."
        onConfirm={confirmCancel}
        onCancel={() => {
          setDialogOpen(false);
          setPendingCancelId(null);
        }}
        confirmText="Yes, Cancel it"
        cancelText="No, Keep it"
        variant="danger"
      />
    </CustomerLayout>
  );
}
