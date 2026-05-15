import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Package, FileText, Send, Clock, CheckCircle2, 
  AlertCircle, ChevronRight, ClipboardList, Info, 
  Layers, Search
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import CustomerLayout from '../../components/CustomerLayout';
import { createPartRequest, getMyPartRequests } from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';

const PartRequests = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ partName: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ message: '', type: '' });

  const loadRequests = async () => {
    setLoading(true);
    try {
      const res = await getMyPartRequests();
      setRequests(res.data || []);
    } catch (e) {
      setFeedback({ message: 'Error: ' + (e.response?.data?.message || e.message), type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadRequests(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ message: '', type: '' });
    try {
      await createPartRequest({
        partName: form.partName.trim(),
        description: form.description.trim()
      });
      setFeedback({ message: 'Your part request has been logged. We will notify you soon.', type: 'success' });
      setForm({ partName: '', description: '' });
      await loadRequests();
    } catch (e) { 
      setFeedback({ message: 'Submission failed: ' + (e.response?.data?.message || e.message), type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending': return <Badge variant="warning">Awaiting Review</Badge>;
      case 'Ordered': return <Badge variant="info">Ordered</Badge>;
      case 'Available': return <Badge variant="success">Ready for Pickup</Badge>;
      case 'Rejected': return <Badge variant="danger">Rejected</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <CustomerLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Request a Part</h1>
          <p className="text-muted-foreground mt-1">Order parts that are currently out of stock.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Request Form */}
          <div className="lg:col-span-4">
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm sticky top-24">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-foreground">New Request</h3>
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Describe the part you need</p>
              </div>

              <AnimatePresence>
                {feedback.message && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`mb-6 p-4 rounded-xl flex items-start gap-3 text-sm font-bold ${feedback.type === 'success' ? 'bg-success/10 text-success border border-success/20' : 'bg-danger/10 text-danger border border-danger/20'}`}
                  >
                    {feedback.type === 'success' ? <CheckCircle2 size={18} className="shrink-0 mt-0.5" /> : <AlertCircle size={18} className="shrink-0 mt-0.5" />}
                    <span className="flex-1 leading-snug">{feedback.message}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={submit} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Part Name</label>
                  <div className="relative">
                    <Package className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                    <input 
                      type="text"
                      placeholder="e.g. Brake Pads for 2022 Toyota Camry"
                      required
                      value={form.partName}
                      onChange={(e) => setForm({ ...form, partName: e.target.value })}
                      className="w-full bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary rounded-md pl-10 py-2.5"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Details</label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 text-muted-foreground" size={16} />
                    <textarea
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Include part number, VIN, or any specific requirements..."
                      className="w-full bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary rounded-md pl-10 min-h-[120px] py-2.5 resize-none"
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
                      <><Send size={16} /> Send Request</>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Request History */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-muted-foreground">
                    <ClipboardList size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground">My Requests</h3>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Track your orders</p>
                  </div>
                </div>
                <Badge variant="secondary">{requests.length} Requests</Badge>
              </div>

              <div className="space-y-4">
                {loading ? (
                  <div className="py-24 flex justify-center">
                    <div className="w-10 h-10 border-4 border-brand/20 border-t-brand rounded-full animate-spin" />
                  </div>
                ) : requests.length === 0 ? (
                  <div className="py-16 text-center bg-muted rounded-xl border border-dashed border-border">
                    <div className="w-16 h-16 bg-card border border-border rounded-2xl flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                      <Package size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-foreground mb-1">No requests found</h3>
                    <p className="text-sm text-muted-foreground">You haven't requested any custom parts yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                    <AnimatePresence mode="popLayout">
                      {requests.map((r, idx) => (
                        <motion.div
                          key={r.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ delay: Math.min(idx * 0.05, 0.3) }}
                          className="flex flex-col sm:flex-row bg-muted rounded-xl border border-border overflow-hidden hover:border-primary/30 transition-colors group"
                        >
                          <div className={`w-full sm:w-1.5 transition-colors ${r.status === 'Pending' ? 'bg-warning' : r.status === 'Approved' ? 'bg-success' : 'bg-primary'}`} />
                          
                          <div className="flex-1 p-5 flex items-start gap-5">
                            <div className="w-12 h-12 rounded-lg bg-card border border-border flex items-center justify-center text-muted-foreground shrink-0 group-hover:bg-primary/10 group-hover:border-primary/20 group-hover:text-primary transition-colors">
                              <Layers size={20} />
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                                <h4 className="text-base font-bold text-foreground truncate pr-4">{r.partName}</h4>
                                {getStatusBadge(r.status)}
                              </div>
                              
                              {r.description && (
                                <p className="text-sm text-muted-foreground mb-3 leading-relaxed line-clamp-2">
                                  {r.description}
                                </p>
                              )}
                              
                              <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-auto">
                                <span className="flex items-center gap-1.5"><Clock size={14} className="text-primary" /> {new Date(r.requestedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                                <span className="w-1 h-1 rounded-full bg-border" />
                                <button className="flex items-center gap-1 hover:text-primary transition-colors"><Info size={14}/> Details</button>
                              </div>
                            </div>
                            
                            <div className="self-center shrink-0">
                              <button className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-card hover:text-foreground transition-colors">
                                <ChevronRight size={16} />
                              </button>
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
    </CustomerLayout>
  );
};

export default PartRequests;
