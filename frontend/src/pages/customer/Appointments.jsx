import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Calendar, 
  Clock, 
  Wrench, 
  AlertCircle, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  Plus, 
  FileText,
  CalendarPlus,
  History,
  Info
} from 'lucide-react'
import Layout from '../../components/Layout'
import { bookAppointment, cancelAppointment, getMyAppointments } from '../../services/api'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

const initialForm = {
  appointmentDate: '',
  serviceType: '',
  notes: ''
}

export default function CustomerAppointments() {
  const [appointments, setAppointments] = useState([])
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [cancellingId, setCancellingId] = useState(null)
  const [feedback, setFeedback] = useState({ message: '', type: '' })

  const load = async () => {
    setLoading(true)
    try {
      const res = await getMyAppointments()
      setAppointments(res.data || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleCancel = async (appointmentId) => {
    if (!window.confirm('Are you sure you wish to cancel this appointment?')) return
    setCancellingId(appointmentId)
    setFeedback({ message: '', type: '' })
    try {
      await cancelAppointment(appointmentId)
      setFeedback({ message: 'Appointment successfully revoked.', type: 'success' })
      await load()
    } catch (err) {
      setFeedback({ message: err?.response?.data?.message || 'Cancellation failed.', type: 'error' })
    } finally {
      setCancellingId(null)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setFeedback({ message: '', type: '' })
    try {
      const localDate = new Date(form.appointmentDate)
      if (Number.isNaN(localDate.getTime())) {
        throw new Error('Please specify a valid chronological timestamp.')
      }
      await bookAppointment({
        appointmentDate: localDate.toISOString(),
        serviceType: form.serviceType.trim(),
        notes: form.notes.trim()
      })
      setForm(initialForm)
      setFeedback({ message: 'Appointment confirmed. Our team is ready.', type: 'success' })
      await load()
    } catch (err) {
      setFeedback({ message: err?.response?.data?.message || err?.message || 'Booking failed.', type: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Scheduled': return <Badge variant="warning">Scheduled</Badge>
      case 'Completed': return <Badge variant="success">Completed</Badge>
      case 'Cancelled': return <Badge variant="danger">Cancelled</Badge>
      default: return <Badge variant="secondary">{status}</Badge>
    }
  }

  return (
    <Layout 
      title="Book Appointment" 
      subtitle="Book a service and see your past visits."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Booking Form */}
        <div className="lg:col-span-5">
          <Card 
            title="Request Service" 
            subtitle="Fill in your appointment details"
            className="border-none shadow-2xl sticky top-8"
          >
            <div className="mt-8 space-y-6">
              {feedback.message && (
                <div className={`p-4 rounded-2xl flex items-center gap-3 text-sm font-bold shadow-sm ${feedback.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'}`}>
                  {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                  {feedback.message}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <Input 
                  label="Date and Time"
                  type="datetime-local"
                  icon={Calendar}
                  required
                  value={form.appointmentDate}
                  onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })}
                />

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Type of Service</label>
                  <div className="relative">
                    <Wrench className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <select 
                      value={form.serviceType}
                      onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
                      required
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-orange-500 transition-all appearance-none"
                    >
                      <option value="">Select a service...</option>
                      <option value="Oil Change">Lubrication & Oil Service</option>
                      <option value="Brake Service">Brake System Inspection</option>
                      <option value="Wheel Alignment">Precision Wheel Alignment</option>
                      <option value="General Maintenance">Full Diagnostic Maintenance</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Additional Notes</label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 text-slate-400" size={16} />
                    <textarea
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      placeholder="e.g. Strange noise in front suspension..."
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-orange-500 transition-all min-h-[100px] resize-none"
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full py-4 shadow-xl shadow-orange-500/20" 
                  loading={submitting}
                  icon={CalendarPlus}
                >
                  Confirm Booking
                </Button>
              </form>
            </div>
          </Card>
        </div>

        {/* Appointment History */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-3">
              <History className="text-orange-500" />
              My Appointments
            </h3>
            <Badge variant="secondary">{appointments.length} Records</Badge>
          </div>

          <div className="space-y-4">
            {loading ? (
              <div className="py-24 text-center">
                <div className="w-12 h-12 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin mx-auto" />
              </div>
            ) : appointments.length === 0 ? (
              <Card className="py-24 border-none shadow-xl text-center bg-slate-50/50 dark:bg-slate-900/50">
                <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl shadow-lg flex items-center justify-center mx-auto mb-6 text-slate-300">
                  <Calendar size={24} />
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">No Appointments Scheduled</h3>
                <p className="text-sm text-slate-400 font-medium">Your vehicle care history is currently empty.</p>
              </Card>
            ) : (
              <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {appointments.map((a, idx) => (
                    <motion.div
                      key={a.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <Card className="p-0 overflow-hidden border-none shadow-xl group">
                        <div className="flex flex-col sm:flex-row">
                          <div className={`w-full sm:w-2 bg-slate-100 dark:bg-slate-800 group-hover:bg-orange-500 transition-colors ${a.status === 'Completed' ? '!bg-emerald-500' : a.status === 'Cancelled' ? '!bg-rose-500' : ''}`} />
                          <div className="flex-1 p-6 flex flex-col sm:flex-row items-start sm:items-center gap-6">
                            <div className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 shadow-inner">
                              <Wrench size={24} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-3 mb-1">
                                <h4 className="text-lg font-black text-slate-900 dark:text-white truncate">{a.serviceType}</h4>
                                {getStatusBadge(a.status)}
                              </div>
                              <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-500">
                                <span className="flex items-center gap-1.5"><Calendar size={14} className="text-orange-500" /> {new Date(a.appointmentDate).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
                                <span className="flex items-center gap-1.5"><Clock size={14} className="text-blue-500" /> {new Date(a.appointmentDate).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                              {a.notes && (
                                <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-xs text-slate-500 flex items-start gap-2 italic">
                                  <Info size={14} className="mt-0.5 shrink-0" />
                                  "{a.notes}"
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-3 w-full sm:w-auto">
                              {a.status === 'Scheduled' && (
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  icon={XCircle} 
                                  className="text-rose-500 border-rose-500/20 hover:bg-rose-500/10 w-full sm:w-auto"
                                  onClick={() => handleCancel(a.id)}
                                  loading={cancellingId === a.id}
                                >
                                  Cancel
                                </Button>
                              )}
                              <Button variant="ghost" size="sm" icon={ChevronRight} className="p-2 h-10 w-10 shrink-0" />
                            </div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}

