import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FileText, 
  Plus, 
  Trash2, 
  Truck, 
  Package, 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Search, 
  ArrowRight,
  TrendingDown,
  ShoppingBag,
  Calendar,
  X,
  PlusCircle,
  ShieldCheck,
  ChevronRight
} from 'lucide-react'
import Layout from '../../components/Layout'
import { createPurchaseInvoice, getParts, getPurchaseInvoices, getVendors } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Table from '../../components/ui/Table'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

const emptyItem = { partId: '', quantity: 1, unitPrice: 0 }

export default function PurchaseInvoices() {
  const [invoices, setInvoices] = useState([])
  const [vendors, setVendors] = useState([])
  const [parts, setParts] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ vendorId: '', notes: '', items: [{ ...emptyItem }] })
  const [feedback, setFeedback] = useState({ message: '', type: '' })

  const load = async () => {
    setLoading(true)
    setFeedback({ message: '', type: '' })
    try {
      const [invoiceResult, vendorResult, partResult] = await Promise.all([
        getPurchaseInvoices(),
        getVendors(),
        getParts()
      ])

      setInvoices(invoiceResult.data || [])
      setVendors(vendorResult.data || [])
      setParts(partResult.data || [])
    } catch (err) {
      setFeedback({ message: 'Synchronous data acquisition failed. Check connectivity.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const updateItem = (idx, patch) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    }))
  }

  const addItem = () => setForm((prev) => ({ ...prev, items: [...prev.items, { ...emptyItem }] }))
  
  const removeItem = (idx) => {
    if (form.items.length === 1) return
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx)
    }))
  }

  const lineSubtotals = form.items.map((item) => Number(item.quantity || 0) * Number(item.unitPrice || 0))
  const total = useMemo(() => lineSubtotals.reduce((sum, x) => sum + x, 0), [lineSubtotals])

  const onPartChange = (idx, partId) => {
    const selected = parts.find((p) => Number(p.id) === Number(partId))
    updateItem(idx, {
      partId,
      unitPrice: selected ? Number(selected.price) : 0
    })
  }

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFeedback({ message: '', type: '' })
    try {
      const payload = {
        vendorId: Number(form.vendorId),
        notes: form.notes,
        items: form.items
          .filter((x) => x.partId && Number(x.quantity) > 0 && Number(x.unitPrice) > 0)
          .map((x) => ({
            partId: Number(x.partId),
            quantity: Number(x.quantity),
            unitCost: Number(x.unitPrice)
          }))
      }
      await createPurchaseInvoice(payload)
      setFeedback({ message: 'Procurement finalized. Stock levels incremented.', type: 'success' })
      setShowCreate(false)
      setForm({ vendorId: '', notes: '', items: [{ ...emptyItem }] })
      await load()
    } catch (err) {
      setFeedback({ message: err?.response?.data?.message || 'Transaction validation failed.', type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const tableColumns = [
    { 
      header: 'Reference', 
      accessor: (row) => (
        <div className="flex items-center gap-2">
          <ShoppingBag size={14} className="text-orange-500" />
          <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">PUR-{row.id}</span>
        </div>
      ) 
    },
    { 
      header: 'Vendor Partner', 
      accessor: (row) => (
        <div className="flex items-center gap-2">
          <Truck size={14} className="text-slate-400" />
          <span className="font-bold text-slate-900 dark:text-white">{row.vendor?.name || row.vendorName || 'Unspecified'}</span>
        </div>
      ) 
    },
    { 
      header: 'Purchase Date', 
      accessor: (row) => (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Calendar size={12} />
          {new Date(row.purchaseDate || row.date || row.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
        </div>
      ) 
    },
    { 
      header: 'Total Cost', 
      accessor: (row) => (
        <span className="font-black text-slate-900 dark:text-white">
          Rs {Number(row.totalAmount || 0).toLocaleString()}
        </span>
      ) 
    },
    { 
      header: 'Volume', 
      accessor: (row) => <Badge variant="secondary">{row.items?.length || 0} SKU Groups</Badge> 
    },
    {
      header: 'Status',
      accessor: () => <Badge variant="success">Completed</Badge>
    }
  ]

  const stats = [
    { label: 'Total Procurement', value: `Rs ${invoices.reduce((s, i) => s + (i.totalAmount || 0), 0).toLocaleString()}`, icon: TrendingDown, color: 'text-rose-500', bg: 'bg-rose-500/10' },
    { label: 'Active Suppliers', value: vendors.length, icon: Truck, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Stock Invoices', value: invoices.length, icon: FileText, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { label: 'SKU Varieties', value: parts.length, icon: Package, color: 'text-emerald-500', bg: 'bg-emerald-500/10' }
  ]

  return (
    <Layout 
      title="Purchase Invoices" 
      subtitle="Manage supplier invoices and stock inventory records."
    >
      <div className="space-y-8">
        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <Card key={i} className="py-4 px-6 flex items-center gap-4 border-none shadow-lg">
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                <stat.icon size={22} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-tight">{stat.label}</p>
                <p className="text-xl font-black text-slate-900 dark:text-white leading-tight">{stat.value}</p>
              </div>
            </Card>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="relative w-full md:w-96 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors" size={18} />
            <input 
              placeholder="Search procurement history..." 
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-orange-500 transition-all shadow-sm"
            />
          </div>
          <Button 
            icon={Plus} 
            onClick={() => setShowCreate(true)}
            className="shadow-lg shadow-orange-500/20"
          >
            Authorize Purchase
          </Button>
        </div>

        {feedback.message && (
          <div className={`p-4 rounded-2xl flex items-center gap-3 text-sm font-bold shadow-sm ${feedback.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'}`}>
            {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            {feedback.message}
          </div>
        )}

        <Card className="p-0 border-none shadow-2xl overflow-hidden">
          <Table 
            columns={tableColumns} 
            data={invoices} 
            loading={loading}
          />
          {!loading && invoices.length === 0 && (
            <div className="text-center py-24">
              <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                <ShoppingBag size={24} />
              </div>
              <p className="text-sm font-bold text-slate-400 italic">No procurement records identified.</p>
            </div>
          )}
        </Card>
      </div>

      {/* Creation Modal */}
      <AnimatePresence>
        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreate(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-5xl my-auto"
            >
              <Card className="p-0 border-none shadow-2xl overflow-visible">
                <button 
                  onClick={() => setShowCreate(false)}
                  className="absolute -top-2 -right-2 w-8 h-8 bg-white dark:bg-slate-800 rounded-full shadow-lg flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors border border-slate-100 dark:border-slate-800 z-10"
                >
                  <X size={16} />
                </button>
                
                <form onSubmit={submit} className="flex flex-col h-full max-h-[90vh]">
                  {/* Modal Header */}
                  <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-orange-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/20">
                        <ShoppingBag size={24} />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-slate-900 dark:text-white leading-none">Create Purchase Invoice</h3>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Invoice Details</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Valuation</p>
                        <p className="text-2xl font-black text-orange-500 leading-none">Rs {total.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>

                  {/* Modal Body */}
                  <div className="p-8 space-y-8 overflow-y-auto flex-1">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Supplier Entity</label>
                        <div className="relative">
                          <Truck className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                          <select 
                            value={form.vendorId} 
                            onChange={(e) => setForm((prev) => ({ ...prev, vendorId: e.target.value }))} 
                            required
                            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-orange-500 transition-all shadow-sm appearance-none"
                          >
                            <option value="">Select global vendor...</option>
                            {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                          </select>
                          <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 rotate-90" size={14} />
                        </div>
                      </div>
                      <Input 
                        label="Logistical Notes"
                        placeholder="e.g. Bulk order, fragile handling..."
                        icon={FileText}
                        value={form.notes}
                        onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                      />
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Parts List</h4>
                        <Badge variant="secondary">{form.items.length} Groups</Badge>
                      </div>

                      <div className="space-y-3">
                        {form.items.map((item, idx) => (
                          <motion.div 
                            key={idx}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end bg-slate-50/50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 group"
                          >
                            <div className="md:col-span-5 space-y-1">
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">SKU Selection</label>
                              <div className="relative">
                                <Package className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                <select 
                                  value={item.partId} 
                                  onChange={(e) => onPartChange(idx, e.target.value)} 
                                  required
                                  className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-orange-500 transition-all appearance-none"
                                >
                                  <option value="">Select SKU...</option>
                                  {parts.map((p) => (
                                    <option key={p.id} value={p.id}>
                                      {p.name} (Cur: {p.stockQuantity})
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                            <div className="md:col-span-2 space-y-1">
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Qty</label>
                              <input 
                                type="number" 
                                min={1} 
                                value={item.quantity} 
                                onChange={(e) => updateItem(idx, { quantity: Number(e.target.value) })} 
                                required
                                className="w-full px-4 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-black focus:outline-none focus:border-orange-500 transition-all"
                              />
                            </div>
                            <div className="md:col-span-2 space-y-1">
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Unit Cost</label>
                              <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">Rs</span>
                                <input 
                                  type="number" 
                                  min={0.01} 
                                  step="0.01" 
                                  value={item.unitPrice} 
                                  onChange={(e) => updateItem(idx, { unitPrice: Number(e.target.value) })} 
                                  required
                                  className="w-full pl-8 pr-4 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-black focus:outline-none focus:border-orange-500 transition-all"
                                />
                              </div>
                            </div>
                            <div className="md:col-span-2 pb-2.5">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Extended</p>
                              <p className="text-xs font-black text-slate-900 dark:text-white leading-none">
                                Rs {lineSubtotals[idx].toLocaleString()}
                              </p>
                            </div>
                            <div className="md:col-span-1 pb-1">
                              <Button 
                                type="button" 
                                variant="ghost" 
                                size="sm" 
                                icon={Trash2} 
                                className="text-rose-500 hover:bg-rose-500/10 h-9 w-9"
                                onClick={() => removeItem(idx)} 
                                disabled={form.items.length === 1}
                              />
                            </div>
                          </motion.div>
                        ))}
                      </div>

                      <Button 
                        type="button" 
                        variant="outline" 
                        icon={PlusCircle} 
                        className="w-full border-dashed border-slate-200 dark:border-slate-800 hover:border-orange-500/50 hover:bg-orange-500/5"
                        onClick={addItem}
                      >
                        Append Line Item
                      </Button>
                    </div>
                  </div>

                  {/* Modal Footer */}
                  <div className="p-8 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <ShieldCheck size={14} className="text-emerald-500" /> Authorized Stock Increment Operation
                    </div>
                    <div className="flex gap-3 w-full md:w-auto">
                      <Button 
                        variant="outline" 
                        onClick={() => setShowCreate(false)}
                        className="px-8 flex-1 md:flex-none"
                      >
                        Abort
                      </Button>
                      <Button 
                        type="submit" 
                        className="flex-1 md:flex-none px-10 shadow-lg shadow-orange-500/20" 
                        loading={saving}
                        disabled={saving || !form.vendorId || form.items.length === 0 || vendors.length === 0}
                        icon={CheckCircle2}
                      >
                        Commit Procurement
                      </Button>
                    </div>
                  </div>
                </form>
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Layout>
  )
}

