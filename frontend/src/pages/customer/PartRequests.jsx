import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Package, 
  FileText, 
  Send, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight,
  ClipboardList,
  Info,
  Layers,
  Search
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Layout from '../../components/Layout'
import { createPartRequest, getMyPartRequests } from '../../services/api'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

const PartRequests = () => {
  const { user } = useAuth()
  const [requests, setRequests] = useState([])
  const [form, setForm] = useState({ partName: '', description: '' })
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState({ message: '', type: '' })

  const loadRequests = async () => {
    setLoading(true)
    try {
      const res = await getMyPartRequests()
      setRequests(res.data || [])
    } catch (e) {
      setFeedback({ message: 'Error: ' + (e.response?.data?.message || e.message), type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadRequests() }, [])

  const submit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setFeedback({ message: '', type: '' })
    try {
      await createPartRequest({
        partName: form.partName.trim(),
        description: form.description.trim()
      })
      setFeedback({ message: 'Your part request has been logged. We will notify you soon.', type: 'success' })
      setForm({ partName: '', description: '' })
      await loadRequests()
    } catch (e) { 
      setFeedback({ message: 'Submission failed: ' + (e.response?.data?.message || e.message), type: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending': return <Badge variant="warning">Awaiting Review</Badge>
      case 'Approved': return <Badge variant="success">Procurement Active</Badge>
      case 'Fulfilled': return <Badge variant="info">Ready for Pickup</Badge>
      default: return <Badge variant="secondary">{status}</Badge>
    }
  }

  return (
    <Layout 
      title="Request a Part" 
      subtitle="Order parts that are currently out of stock."
    >
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Request Form */}
        <div className="lg:col-span-5">
          <Card 
            title="New Request" 
            subtitle="Describe the part you need"
            className="border-none shadow-2xl sticky top-8"
          >
            <div className="mt-8 space-y-6">
              {feedback.message && (
                <div className={`p-4 rounded-2xl flex items-center gap-3 text-sm font-bold shadow-sm ${feedback.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'}`}>
                  {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                  <span className="flex-1 leading-snug">{feedback.message}</span>
                </div>
              )}

              <form onSubmit={submit} className="space-y-6">
                <Input 
                  label="Part Name"
                  placeholder="e.g. Brake Pads for 2022 Toyota Camry"
                  icon={Package}
                  required
                  value={form.partName}
                  onChange={(e) => setForm({ ...form, partName: e.target.value })}
                />

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Details</label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 text-slate-400" size={16} />
                    <textarea
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Include part number, VIN, or any specific requirements..."
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-orange-500 transition-all min-h-[120px] resize-none"
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full py-4 shadow-xl shadow-orange-500/20" 
                  loading={submitting}
                  icon={Send}
                >
                  Send Request
                </Button>
              </form>
            </div>
          </Card>
        </div>

        {/* Request History */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-3">
              <ClipboardList className="text-orange-500" />
              My Requests
            </h3>
            <Badge variant="secondary">{requests.length} Requests</Badge>
          </div>

          <div className="space-y-4">
            {loading ? (
              <div className="py-24 text-center">
                <div className="w-12 h-12 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin mx-auto" />
              </div>
            ) : requests.length === 0 ? (
              <Card className="py-24 border-none shadow-xl text-center bg-slate-50/50 dark:bg-slate-900/50">
                <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl shadow-lg flex items-center justify-center mx-auto mb-6 text-slate-300">
                  <Package size={24} />
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">No requests found</h3>
                <p className="text-sm text-slate-400 font-medium">You haven't requested any custom parts yet.</p>
              </Card>
            ) : (
              <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {requests.map((r, idx) => (
                    <motion.div
                      key={r.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <Card className="p-0 overflow-hidden border-none shadow-xl group">
                        <div className="flex">
                          <div className={`w-1.5 ${r.status === 'Pending' ? 'bg-orange-500' : 'bg-emerald-500'}`} />
                          <div className="flex-1 p-5 flex items-start gap-5">
                            <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 shadow-inner group-hover:scale-110 transition-transform">
                              <Layers size={20} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1.5">
                                <h4 className="text-base font-black text-slate-900 dark:text-white truncate pr-4">{r.partName}</h4>
                                {getStatusBadge(r.status)}
                              </div>
                              {r.description && (
                                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 leading-relaxed line-clamp-2 italic">
                                  "{r.description}"
                                </p>
                              )}
                              <div className="flex items-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                <span className="flex items-center gap-1"><Clock size={12}/> {new Date(r.requestedAt).toLocaleDateString()}</span>
                                <span className="w-1 h-1 rounded-full bg-slate-300" />
                                <span className="flex items-center gap-1 text-orange-500/70 hover:text-orange-500 cursor-pointer transition-colors"><Info size={12}/> Details</span>
                              </div>
                            </div>
                            <div className="self-center">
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

export default PartRequests

