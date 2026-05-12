import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FileText, 
  Mail, 
  CheckCircle2, 
  Printer, 
  ArrowLeft, 
  Calendar, 
  User, 
  CreditCard, 
  ChevronRight,
  Package,
  AlertCircle,
  Clock,
  Download
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Layout from '../../components/Layout'
import { getInvoiceById, markInvoicePaid, sendInvoiceEmail } from '../../services/api'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Table from '../../components/ui/Table'
import Button from '../../components/ui/Button'

const InvoiceDetail = () => {
  const { user } = useAuth()
  const { id } = useParams()
  const navigate = useNavigate()
  const [invoice, setInvoice] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [markingPaid, setMarkingPaid] = useState(false)
  const [feedback, setFeedback] = useState({ message: '', type: '' })

  useEffect(() => {
    getInvoiceById(id)
      .then(r => setInvoice(r.data))
      .catch(() => setFeedback({ message: 'Failed to retrieve invoice details.', type: 'error' }))
      .finally(() => setLoading(false))
  }, [id])

  const sendEmail = async () => {
    setSending(true)
    setFeedback({ message: '', type: '' })
    try {
      await sendInvoiceEmail(id)
      setFeedback({ message: 'Invoice digital copy dispatched to customer email.', type: 'success' })
      setInvoice(p => ({ ...p, emailSent: true }))
    } catch (e) { 
      setFeedback({ message: 'Dispatch failed: ' + (e.response?.data?.message || 'Mail server error'), type: 'error' }) 
    } finally {
      setSending(false)
    }
  }

  const handleMarkPaid = async () => {
    setMarkingPaid(true)
    setFeedback({ message: '', type: '' })
    try {
      await markInvoicePaid(id)
      setInvoice((p) => (p ? { ...p, isPaid: true } : p))
      setFeedback({ message: 'Payment status updated to "Paid" successfully.', type: 'success' })
    } catch (e) {
      setFeedback({ message: 'Update failed: ' + (e.response?.data?.message || 'Database error'), type: 'error' })
    } finally {
      setMarkingPaid(false)
    }
  }

  if (loading) return <Layout><div className="flex items-center justify-center min-h-[400px]"><Clock className="animate-spin text-orange-500" /></div></Layout>
  
  if (!invoice) return (
    <Layout>
      <div className="text-center py-20">
        <AlertCircle size={48} className="mx-auto text-rose-500 mb-4" />
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Invoice Not Found</h2>
        <Button variant="ghost" className="mt-4" onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    </Layout>
  )

  const tableColumns = [
    { 
      header: 'Line Item', 
      accessor: (row) => (
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
            <Package size={14} />
          </div>
          <span className="font-bold text-slate-900 dark:text-white">{row.partName || row.part?.name || `Part #${row.partId}`}</span>
        </div>
      ) 
    },
    { header: 'Quantity', accessor: (row) => <Badge variant="secondary">{row.quantity}x</Badge> },
    { header: 'Unit Price', accessor: (row) => <span className="text-slate-500 font-medium">Rs {row.unitPrice?.toLocaleString()}</span> },
    { header: 'Subtotal', accessor: (row) => <span className="font-black text-slate-900 dark:text-white">Rs {row.subTotal?.toLocaleString()}</span> }
  ]

  return (
    <Layout 
      title={`Invoice #${invoice.id}`} 
      subtitle="Invoice Details"
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Action Toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-2">
          <Button variant="ghost" icon={ArrowLeft} onClick={() => navigate(-1)}>Back to Ledger</Button>
          <div className="flex items-center gap-2">
            {!invoice.isPaid && (
              <Button 
                variant="success" 
                icon={CheckCircle2} 
                onClick={handleMarkPaid} 
                loading={markingPaid}
              >
                Mark as Paid
              </Button>
            )}
            <Button 
              variant="secondary" 
              icon={Mail} 
              onClick={sendEmail} 
              loading={sending}
            >
              {invoice.emailSent ? 'Resend Copy' : 'Dispatch Email'}
            </Button>
            <Button variant="outline" icon={Printer} onClick={() => window.print()}>Print</Button>
          </div>
        </div>

        <AnimatePresence>
          {feedback.message && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`p-4 rounded-2xl flex items-center gap-3 text-sm font-bold shadow-lg ${feedback.type === 'success' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}
            >
              {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              {feedback.message}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Invoice Body */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-0 overflow-hidden border-none shadow-2xl">
              {/* Invoice Header Branding */}
              <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-orange-500/5 to-transparent flex flex-col md:flex-row justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-orange-500/20">
                      A
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tighter">AutoPartsPro</h2>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">Vehicle Systems</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Billing To</p>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">{invoice.customerName || invoice.customer?.fullName || 'N/A'}</h3>
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <Mail size={14} className="text-orange-500" /> {invoice.customerEmail || invoice.customer?.email}
                    </div>
                  </div>
                </div>

                <div className="text-left md:text-right space-y-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Invoice ID</p>
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white">INV-{invoice.id}</h2>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Date Issued</p>
                    <div className="flex items-center md:justify-end gap-2 text-sm font-bold text-slate-900 dark:text-white">
                      <Calendar size={14} className="text-orange-500" />
                      {new Date(invoice.date || invoice.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="min-h-[300px]">
                <Table 
                  columns={tableColumns} 
                  data={invoice.items || []}
                  loading={false}
                />
              </div>

              {/* Total Calculation Area */}
              <div className="p-8 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className={`p-2 rounded-lg ${invoice.isPaid ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                      <CreditCard size={16} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Status</p>
                      <p className={`text-xs font-black uppercase ${invoice.isPaid ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {invoice.isPaid ? 'Payment Finalized' : 'Payment Awaiting'}
                      </p>
                    </div>
                  </div>
                  {invoice.emailSent && (
                    <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-600 uppercase tracking-widest px-1">
                      <CheckCircle2 size={12} /> Digital copy dispatched
                    </div>
                  )}
                </div>

                <div className="w-full md:w-64 space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500 font-medium">Subtotal</span>
                    <span className="font-bold text-slate-900 dark:text-white">Rs {invoice.totalAmount?.toLocaleString()}</span>
                  </div>
                  {invoice.discountApplied && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-emerald-500 font-medium">Discount (10%)</span>
                      <span className="font-bold text-emerald-500">- Rs {invoice.discountAmount?.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="h-px bg-slate-200 dark:bg-slate-800 my-1" />
                  <div className="flex justify-between items-end">
                    <span className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1">Total</span>
                    <span className="text-3xl font-black text-slate-900 dark:text-white leading-none">Rs {invoice.finalAmount?.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar: Meta Info */}
          <div className="space-y-6">
            <Card title="Management Info" subtitle="Staff and audit trail">
              <div className="space-y-6 mt-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 shadow-inner">
                    <User size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">Created By</p>
                    <p className="text-sm font-black text-slate-900 dark:text-white">System Operator</p>
                    <p className="text-[10px] text-slate-400 font-medium italic">Internal ID: {invoice.createdByStaffId || 'System'}</p>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Compliance</h4>
                  <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 font-medium">
                    <ShieldCheck size={14} className="text-emerald-500" /> Tax compliant document
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 font-medium">
                    <ShieldCheck size={14} className="text-emerald-500" /> Digital signature valid
                  </div>
                </div>
              </div>
            </Card>

            <Card className="bg-orange-500/5 border-orange-500/20 p-6">
              <div className="flex items-center gap-3 mb-3">
                <Download className="text-orange-500" size={20} />
                <h4 className="text-sm font-black text-orange-600 uppercase tracking-widest">Storage</h4>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium mb-4">
                This document is securely archived in the cloud ledger. You can download a PDF copy for physical filing.
              </p>
              <Button variant="outline" className="w-full" size="sm">Download PDF</Button>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  )
}

const ShieldCheck = ({ size, className }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    <path d="m9 12 2 2 4-4" />
  </svg>
)

export default InvoiceDetail

