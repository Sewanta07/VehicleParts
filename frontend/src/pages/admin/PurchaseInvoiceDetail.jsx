import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Calendar, ArrowLeft, Truck, Package, Download, Clock, AlertCircle } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { getPurchaseInvoiceById } from '../../services/api'
import Card from '../../components/ui/Card'
import Table from '../../components/ui/Table'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'

export default function PurchaseInvoiceDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [invoice, setInvoice] = useState(null)
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState({ message: '', type: '' })

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getPurchaseInvoiceById(id)
        setInvoice(res.data)
      } catch (err) {
        setFeedback({ message: 'Failed to load purchase invoice details.', type: 'error' })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const tableColumns = [
    { header: 'Part', accessor: (row) => (
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-muted text-muted-foreground"><Package size={14} /></div>
        <span className="font-bold text-foreground">{row.partName || row.part?.name || `Part #${row.partId}`}</span>
      </div>
    ) },
    { header: 'Quantity', accessor: (row) => <Badge variant="secondary">{row.quantity}x</Badge> },
    { header: 'Unit Cost', accessor: (row) => <span className="font-mono">Rs {row.unitCost?.toLocaleString()}</span> },
    { header: 'Line Total', accessor: (row) => <span className="font-black">Rs {(row.unitCost * row.quantity)?.toLocaleString()}</span> }
  ]

  if (loading) return <AdminLayout><div className="flex items-center justify-center min-h-[400px]"><Clock className="animate-spin text-primary" /></div></AdminLayout>

  if (!invoice) return (
    <AdminLayout>
      <div className="text-center py-20">
        <AlertCircle size={48} className="mx-auto text-danger mb-4" />
        <h2 className="text-2xl font-black text-foreground">Purchase Invoice Not Found</h2>
        <Button variant="ghost" className="mt-4" onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    </AdminLayout>
  )

  return (
    <AdminLayout title={`Purchase #${invoice.id}`} subtitle="Purchase Invoice Details">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" onClick={() => navigate(-1)} icon={ArrowLeft}>Back to Purchases</Button>
          <div className="flex items-center gap-3">
            <Button variant="outline" icon={Download} onClick={() => window.print()}>Print</Button>
          </div>
        </div>

        {feedback.message && (
          <div className={`p-4 rounded-xl ${feedback.type === 'error' ? 'bg-danger/10 text-danger' : 'bg-success/10 text-success'}`}>
            {feedback.message}
          </div>
        )}

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black">Vendor</h3>
              <p className="text-sm text-muted-foreground mt-1">{invoice.vendor?.name || invoice.vendorName || 'Unknown'}</p>
              <p className="text-xs text-muted-foreground mt-1">{invoice.vendor?.email}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Reference</p>
              <h2 className="text-2xl font-black">PUR-{invoice.id}</h2>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-2"><Calendar size={14} /> {new Date(invoice.purchaseDate || invoice.date || invoice.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        </Card>

        <Card>
          <Table columns={tableColumns} data={invoice.items || []} loading={false} />
        </Card>

        <div className="flex justify-end">
          <div className="w-64 space-y-2">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-bold">Rs {invoice.totalAmount?.toLocaleString()}</span></div>
            <div className="h-px bg-border my-2" />
            <div className="flex justify-between"><span className="text-xs font-black uppercase text-muted-foreground">Total</span><span className="text-2xl font-black">Rs {invoice.finalAmount?.toLocaleString() || invoice.totalAmount?.toLocaleString()}</span></div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
