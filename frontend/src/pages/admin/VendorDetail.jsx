import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Phone, Mail, MapPin, Package, Calendar, Truck, Clock, AlertCircle } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { getVendors, getVendorById, getPurchaseInvoices } from '../../services/api'
import Card from '../../components/ui/Card'
import Table from '../../components/ui/Table'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'

export default function VendorDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [vendor, setVendor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getVendorById(id)
        const vendorData = res.data || null

        // If backend did not include purchaseInvoices, fetch and attach related purchases
        if (vendorData && (!vendorData.purchaseInvoices || vendorData.purchaseInvoices.length === 0)) {
          try {
            const invRes = await getPurchaseInvoices()
            const allInv = invRes.data || []
            const related = allInv.filter(inv => {
              if (inv.vendorId && vendorData.id) {
                try { if (Number(inv.vendorId) === Number(vendorData.id)) return true } catch { }
              }
              if (inv.vendor && inv.vendor.id && vendorData.id) {
                try { if (Number(inv.vendor.id) === Number(vendorData.id)) return true } catch { }
              }
              // fallback: compare by vendor name if id is not available in invoice DTO
              if (inv.vendorName && vendorData.name) {
                const a = (inv.vendorName || '').toLowerCase()
                const b = (vendorData.name || '').toLowerCase()
                if (a === b || a.includes(b) || b.includes(a)) return true
              }
              return false
            })
            vendorData.purchaseInvoices = related
          } catch (e) {
            // ignore failures and leave purchaseInvoices empty
          }
        }

        setVendor(vendorData)
      } catch (err) {
        setFeedback({ type: 'error', message: 'Unable to load vendor details.' })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const invoicesColumns = [
    { header: 'Reference', accessor: (row) => <span className="font-black">PUR-{row.id}</span> },
    { header: 'Date', accessor: (row) => new Date(row.purchaseDate || row.date || row.createdAt).toLocaleDateString() },
    { header: 'Total', accessor: (row) => <span className="font-bold">Rs {row.totalAmount?.toLocaleString()}</span> },
    { header: 'Items', accessor: (row) => <Badge variant="secondary">{(row.items || []).length}</Badge> }
    ,{ header: 'Actions', accessor: (row) => (
      <div className="flex justify-end">
        <Button size="sm" variant="outline" onClick={() => navigate(`/admin/purchase-invoices/${row.id}`)}>View</Button>
      </div>
    ) }
  ]

  if (loading) return <AdminLayout><div className="flex items-center justify-center min-h-[400px]"><Clock className="animate-spin text-primary" /></div></AdminLayout>

  if (!vendor) return (
    <AdminLayout>
      <div className="text-center py-20">
        <AlertCircle size={48} className="mx-auto text-danger mb-4" />
        <h2 className="text-2xl font-black text-foreground">Vendor Not Found</h2>
        <Button variant="ghost" className="mt-4" onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    </AdminLayout>
  )

  return (
    <AdminLayout title={vendor.name} subtitle="Vendor Details">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" onClick={() => navigate(-1)} icon={ArrowLeft}>Back to Vendors</Button>
        </div>

        {feedback && (
          <div className={`p-4 rounded-xl ${feedback.type === 'error' ? 'bg-danger/10 text-danger' : 'bg-success/10 text-success'}`}>
            {feedback.message}
          </div>
        )}

        <Card className="p-6">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <h3 className="text-sm font-black text-muted-foreground uppercase">Contact</h3>
              <p className="mt-2 text-lg font-bold">{vendor.name}</p>
              {vendor.phone && <p className="mt-1 text-sm text-muted-foreground flex items-center gap-2"><Phone size={14} /> {vendor.phone}</p>}
              {vendor.email && <p className="mt-1 text-sm text-muted-foreground flex items-center gap-2"><Mail size={14} /> {vendor.email}</p>}
            </div>
            <div>
              <h3 className="text-sm font-black text-muted-foreground uppercase">Address</h3>
              <p className="mt-2 text-sm text-muted-foreground flex items-start gap-2"><MapPin size={14} /> {vendor.address || '—'}</p>
            </div>
            <div className="text-right">
              <h3 className="text-sm font-black text-muted-foreground uppercase">Stats</h3>
              <div className="mt-2">
                <div className="flex justify-between"><span className="text-muted-foreground">Invoices</span><span className="font-bold">{(vendor.purchaseInvoices || []).length}</span></div>
                <div className="flex justify-between mt-1"><span className="text-muted-foreground">Parts Supplied</span><span className="font-bold">{vendor.partsCount || vendor.parts?.length || 0}</span></div>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <h4 className="font-black mb-3">Purchase Invoices</h4>
          <Table columns={invoicesColumns} data={vendor.purchaseInvoices || []} onRowClick={(row) => navigate(`/admin/purchase-invoices/${row.id}`)} />
        </Card>

        <div className="flex justify-end">
          <Button variant="outline" onClick={() => navigate('/admin/vendors')}>Back to list</Button>
        </div>
      </div>
    </AdminLayout>
  )
}
