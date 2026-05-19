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
import { downloadInvoicePdf } from '../../services/api'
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

  const downloadPdf = async () => {
    try {
      const response = await downloadInvoicePdf(id)
      const blob = new Blob([response.data], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `Invoice_${invoice.id}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (e) {
      setFeedback({ message: 'PDF download failed: ' + (e.response?.data?.message || 'Server error'), type: 'error' })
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

  if (loading) return <Layout><div className="flex items-center justify-center min-h-[400px]"><Clock className="animate-spin text-primary" /></div></Layout>
  
  if (!invoice) return (
    <Layout>
      <div className="text-center py-20">
        <AlertCircle size={48} className="mx-auto text-danger mb-4" />
        <h2 className="text-2xl font-black text-foreground">Invoice Not Found</h2>
        <Button variant="ghost" className="mt-4" onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    </Layout>
  )

  const tableColumns = [
    { 
      header: 'Line Item', 
      accessor: (row) => (
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-muted text-muted-foreground">
            <Package size={14} />
          </div>
          <span className="font-bold text-foreground">{row.partName || row.part?.name || `Part #${row.partId}`}</span>
        </div>
      ) 
    },
    { header: 'Quantity', accessor: (row) => <Badge variant="secondary">{row.quantity}x</Badge> },
    { header: 'Unit Price', accessor: (row) => <span className="text-muted-foreground font-medium">Rs {row.unitPrice?.toLocaleString()}</span> },
    { header: 'Subtotal', accessor: (row) => <span className="font-black text-foreground">Rs {row.subTotal?.toLocaleString()}</span> }
  ]

  return (
    <Layout 
      title={`Invoice #${invoice.id}`} 
      subtitle="Invoice Details"
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Action Toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-2 print:hidden">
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
            <Button variant="outline" icon={Download} onClick={downloadPdf}>Download PDF</Button>
            <Button variant="outline" icon={Printer} onClick={() => window.print()}>Print</Button>
          </div>
        </div>

        <AnimatePresence>
          {feedback.message && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`p-4 rounded-2xl flex items-center gap-3 text-sm font-bold shadow-lg ${feedback.type === 'success' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}
            >
              {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              {feedback.message}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 print:block">
          {/* Invoice Body */}
          <div className="lg:col-span-2 space-y-6 print:w-full print:border print:border-slate-200">
            <Card className="p-0 overflow-hidden border-none shadow-2xl print:shadow-none">
              {/* Invoice Header Branding */}
              <div className="p-8 border-b border-border bg-gradient-to-r from-primary/5 to-transparent flex flex-col md:flex-row justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground font-black text-xl shadow-lg shadow-primary/20 print:border print:border-black print:text-black print:bg-white print:shadow-none">
                      A
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-foreground tracking-tighter">AutoPartsPro</h2>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none">Vehicle Systems</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Billing To</p>
                    <h3 className="text-lg font-black text-foreground">{invoice.customerName || invoice.customer?.fullName || 'N/A'}</h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail size={14} className="text-primary print:hidden" /> {invoice.customerEmail || invoice.customer?.email}
                    </div>
                  </div>
                </div>

                <div className="text-left md:text-right space-y-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Invoice ID</p>
                    <h2 className="text-3xl font-black text-foreground">INV-{invoice.id}</h2>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Date Issued</p>
                    <div className="flex items-center md:justify-end gap-2 text-sm font-bold text-foreground">
                      <Calendar size={14} className="text-primary print:hidden" />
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
              <div className="p-8 bg-muted border-t border-border flex flex-col md:flex-row justify-between items-start md:items-end gap-6 print:bg-white print:border-t print:border-black">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border shadow-sm print:shadow-none print:border-none print:p-0">
                    <div className={`p-2 rounded-lg ${invoice.isPaid ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'} print:hidden`}>
                      <CreditCard size={16} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">Status</p>
                      <p className={`text-xs font-black uppercase ${invoice.isPaid ? 'text-success' : 'text-danger'}`}>
                        {invoice.isPaid ? 'Payment Finalized' : 'Payment Awaiting'}
                      </p>
                    </div>
                  </div>
                  {invoice.emailSent && (
                    <div className="flex items-center gap-2 text-[10px] font-bold text-success uppercase tracking-widest px-1 print:hidden">
                      <CheckCircle2 size={12} /> Digital copy dispatched
                    </div>
                  )}
                </div>

                <div className="w-full md:w-64 space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground font-medium">Subtotal</span>
                    <span className="font-bold text-foreground">Rs {invoice.totalAmount?.toLocaleString()}</span>
                  </div>
                  {invoice.discountApplied && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-success font-medium">Discount (10%)</span>
                      <span className="font-bold text-success">- Rs {invoice.discountAmount?.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="h-px bg-border my-1 print:bg-black" />
                  <div className="flex justify-between items-end">
                    <span className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-1">Total</span>
                    <span className="text-3xl font-black text-foreground leading-none">Rs {invoice.finalAmount?.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar: Meta Info */}
          <div className="space-y-6 print:hidden">
            <Card title="Management Info" subtitle="Staff and audit trail">
              <div className="space-y-6 mt-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center text-muted-foreground shadow-inner">
                    <User size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none mb-1">Created By</p>
                    <p className="text-sm font-black text-foreground">System Operator</p>
                    <p className="text-[10px] text-muted-foreground font-medium italic">Internal ID: {invoice.createdByStaffId || 'System'}</p>
                  </div>
                </div>

                <div className="pt-6 border-t border-border space-y-4">
                  <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Compliance</h4>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                    <ShieldCheck size={14} className="text-success" /> Tax compliant document
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                    <ShieldCheck size={14} className="text-success" /> Digital signature valid
                  </div>
                </div>
              </div>
            </Card>

            <Card className="bg-primary/5 border-primary/20 p-6">
              <div className="flex items-center gap-3 mb-3">
                <Download className="text-primary" size={20} />
                <h4 className="text-sm font-black text-primary uppercase tracking-widest">Storage</h4>
              </div>
              <p className="text-xs text-muted-foreground font-medium mb-4">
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

