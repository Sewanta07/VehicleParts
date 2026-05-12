import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  User, 
  Package, 
  ShoppingCart, 
  Plus, 
  Trash2, 
  CreditCard, 
  Receipt, 
  Tag, 
  ArrowRight,
  Minus,
  CheckCircle2,
  AlertCircle,
  ChevronDown
} from 'lucide-react'
import Layout from '../../components/Layout'
import { createInvoice, getCustomers, getParts } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Table from '../../components/ui/Table'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function CreateInvoice() {
  const { user } = useAuth()
  const [customers, setCustomers] = useState([])
  const [parts, setParts] = useState([])
  const [customerId, setCustomerId] = useState('')
  const [selectedPartId, setSelectedPartId] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [isCredit, setIsCredit] = useState(false)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [customerInvoicesCount, setCustomerInvoicesCount] = useState(0)

  useEffect(() => {
    const load = async () => {
      try {
        const [customersRes, partsRes] = await Promise.all([getCustomers(), getParts()])
        setCustomers(customersRes.data || [])
        setParts(partsRes.data || [])
      } catch (err) {
        setIsError(true)
        setMessage('Could not load parts list. Please try again.')
      }
    }
    load()
  }, [])

  const selectedPart = useMemo(
    () => parts.find((p) => p.id === Number(selectedPartId)),
    [parts, selectedPartId]
  )

  useEffect(() => {
    if (customerId) {
      const customer = customers.find(c => c.id === Number(customerId))
      // In a real app, the API would return invoice count. 
      // If the customer object has it, use it. Otherwise assume it's in the history.
      // For now, let's assume if they are in the registry, we check their history.
      setCustomerInvoicesCount(customer?.invoices?.length || 0)
    } else {
      setCustomerInvoicesCount(0)
    }
  }, [customerId, customers])

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
    [items]
  )
  // Loyalty Discount: 10% for repeat customers OR orders over 5000
  const isLoyal = customerInvoicesCount > 0
  const discount = (isLoyal || subtotal > 5000) ? subtotal * 0.1 : 0
  const total = subtotal - discount

  const addItem = () => {
    if (!selectedPart || quantity < 1) return
    if (quantity > selectedPart.stockQuantity) {
      setIsError(true)
      setMessage(`Stock Alert: Only ${selectedPart.stockQuantity} units remaining.`)
      return
    }
    const existing = items.find((i) => i.partId === selectedPart.id)
    if (existing) {
      const nextQuantity = existing.quantity + quantity
      if (nextQuantity > selectedPart.stockQuantity) {
        setIsError(true)
        setMessage(`Limit reached for ${selectedPart.name}. Max stock is ${selectedPart.stockQuantity}.`)
        return
      }
      setItems(items.map((i) => i.partId === selectedPart.id ? { ...i, quantity: nextQuantity } : i))
    } else {
      setItems([...items, { partId: selectedPart.id, partName: selectedPart.name, quantity, unitPrice: selectedPart.price }])
    }
    setIsError(false)
    setMessage('')
    setQuantity(1)
    setSelectedPartId('')
  }

  const removeItem = (partId) => setItems(items.filter((i) => i.partId !== partId))

  const handleSubmit = async () => {
    if (!customerId || items.length === 0) return
    setLoading(true)
    setMessage('')
    setIsError(false)
    try {
      await createInvoice({
        customerId: Number(customerId),
        isCredit,
        createdByStaffId: user?.id || 0,
        items: items.map((i) => ({ partId: i.partId, quantity: i.quantity }))
      })
      setItems([])
      setCustomerId('')
      setIsCredit(false)
      setMessage('Invoice created successfully.')
      setIsError(false)
      
      // Reset after success
      setTimeout(() => setMessage(''), 5000)
    } catch (err) {
      const serverMessage = err?.response?.data?.message || 'Transaction failed. Please verify stock levels.'
      setMessage(serverMessage)
      setIsError(true)
    } finally {
      setLoading(false)
    }
  }

  const tableColumns = [
    { 
      header: 'Part', 
      accessor: (row) => (
        <div className="flex items-center gap-2">
          <Package size={14} className="text-orange-500" />
          <span className="font-bold text-slate-900 dark:text-white">{row.partName}</span>
        </div>
      ) 
    },
    { header: 'Qty', accessor: (row) => <Badge variant="secondary">{row.quantity}x</Badge> },
    { header: 'Unit Price', accessor: (row) => <span className="text-slate-500">Rs {row.unitPrice.toLocaleString()}</span> },
    { header: 'Subtotal', accessor: (row) => <span className="font-black text-slate-900 dark:text-white">Rs {(row.quantity * row.unitPrice).toLocaleString()}</span> },
    { 
      header: '', 
      accessor: (row) => (
        <button 
          onClick={() => removeItem(row.partId)}
          className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-rose-500 rounded-lg transition-colors"
        >
          <Trash2 size={16} />
        </button>
      ) 
    }
  ]

  return (
    <Layout 
      title="Create Invoice" 
      subtitle="Create and print new customer invoices."
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Form Area */}
        <div className="lg:col-span-2 space-y-6">
          <Card 
            title="Invoice Details" 
            subtitle="Select customer and payment terms"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">Customer</label>
                <div className="relative">
                  <select 
                    value={customerId} 
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="w-full pl-10 pr-10 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm focus:outline-none focus:border-orange-500 transition-all appearance-none"
                  >
                    <option value="">Select a customer...</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>{c.fullName} ({c.phone})</option>
                    ))}
                  </select>
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                </div>
              </div>

              <div className="flex flex-col justify-end pb-1">
                <label className="flex items-center gap-3 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 cursor-pointer hover:border-orange-500/50 transition-all">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${isCredit ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
                    <CreditCard size={20} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">Credit Sale</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Enable for deferred payment</p>
                  </div>
                  <input 
                    type="checkbox" 
                    className="hidden"
                    checked={isCredit} 
                    onChange={(e) => setIsCredit(e.target.checked)} 
                  />
                  <div className={`w-5 h-5 rounded-full border-2 transition-all flex items-center justify-center ${isCredit ? 'border-orange-500 bg-orange-500' : 'border-slate-300'}`}>
                    {isCredit && <Plus size={12} className="text-white" />}
                  </div>
                </label>
              </div>
            </div>
          </Card>

          <Card 
            title="Cart Items" 
            subtitle="Add parts and products to this invoice"
          >
            {/* Quick Add Form */}
            <div className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-3xl border border-slate-100 dark:border-slate-800/50 mb-6 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">Select Part</label>
                  <div className="relative">
                    <select 
                      value={selectedPartId} 
                      onChange={(e) => setSelectedPartId(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-orange-500 transition-all appearance-none"
                    >
                      <option value="">Search for a part...</option>
                      {parts.map((p) => (
                        <option key={p.id} value={p.id}>{p.name} (Rs {p.price} · {p.stockQuantity} in stock)</option>
                      ))}
                    </select>
                    <Package className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">Quantity</label>
                  <div className="flex items-center bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden h-[42px]">
                    <button 
                      type="button" 
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      className="px-3 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                    >
                      <Minus size={14} />
                    </button>
                    <input 
                      type="number" 
                      value={quantity} 
                      onChange={(e) => setQuantity(Number(e.target.value))} 
                      className="w-full text-center bg-transparent text-sm font-bold focus:outline-none" 
                    />
                    <button 
                      type="button" 
                      onClick={() => setQuantity(q => q + 1)}
                      className="px-3 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
                <Button 
                  onClick={addItem} 
                  className="h-[42px] w-full"
                  disabled={!selectedPartId}
                  icon={Plus}
                >
                  Add
                </Button>
              </div>
            </div>

            {/* Cart Table */}
            <div className="min-h-[200px]">
              <Table 
                columns={tableColumns} 
                data={items}
                loading={false}
              />
              {items.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                    <ShoppingCart size={24} />
                  </div>
                  <p className="text-sm font-bold text-slate-400 italic">No items added to the cart yet.</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right: Summary Area */}
        <div className="space-y-6">
          <Card className="sticky top-24 border-none shadow-2xl bg-slate-900 text-white overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Receipt size={120} />
            </div>
            <div className="relative z-10">
              <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                <Receipt className="text-orange-500" size={24} /> Order Summary
              </h3>

              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm font-medium">
                  <span className="text-slate-400">Subtotal</span>
                  <span>Rs {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-sm font-medium">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Loyalty Discount</span>
                    {isLoyal && <Badge variant="info" size="xs">REPEAT CUSTOMER</Badge>}
                    {discount > 0 && !isLoyal && <Badge variant="success" size="xs">BULK ORDER</Badge>}
                  </div>
                  <span className="text-emerald-400">- Rs {discount.toLocaleString()}</span>
                </div>
                <div className="h-px bg-slate-800 my-2" />
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Grand Total</p>
                    <p className="text-3xl font-black text-white">Rs {total.toLocaleString()}</p>
                  </div>
                  <div className={`p-2 rounded-lg ${isCredit ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                    {isCredit ? <CreditCard size={20} /> : <CheckCircle2 size={20} />}
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-3">
                <Button 
                  className="w-full h-[54px] text-base" 
                  size="lg"
                  onClick={handleSubmit} 
                  disabled={loading || !customerId || items.length === 0}
                  loading={loading}
                >
                  Generate Invoice
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full text-slate-400 hover:text-white"
                  onClick={() => setItems([])}
                  disabled={items.length === 0}
                >
                  Clear Cart
                </Button>
              </div>

              {message && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mt-6 p-4 rounded-2xl flex items-center gap-3 text-sm font-bold ${isError ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-500'}`}
                >
                  {isError ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
                  {message}
                </motion.div>
              )}
            </div>
          </Card>

          {/* Quick Info */}
          <Card className="bg-orange-500/5 border-orange-500/20">
            <h4 className="text-sm font-black text-orange-600 uppercase tracking-widest mb-2 flex items-center gap-2">
              <Tag size={16} /> Discount Logic
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
              Repeat customers (1+ past invoices) OR orders above <span className="font-bold text-slate-900 dark:text-white">Rs 5,000</span> automatically qualify for a <span className="text-emerald-500 font-bold">10% Loyalty Discount</span>.
            </p>
          </Card>
        </div>
      </div>
    </Layout>
  )
}

