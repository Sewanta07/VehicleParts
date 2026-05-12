import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Package, 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  Filter, 
  Download, 
  TrendingDown, 
  Truck,
  Layers,
  ChevronDown,
  X,
  AlertCircle
} from 'lucide-react'
import Layout from '../../components/Layout'
import { createPart, deletePart, getParts, getVendors, updatePart } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Table from '../../components/ui/Table'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function Parts() {
  const { user } = useAuth()
  const [parts, setParts] = useState([])
  const [vendors, setVendors] = useState([])
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', category: '', price: '', stockQuantity: '', vendorId: '' })
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    try {
      setLoading(true)
      const [partsRes, vendorsRes] = await Promise.all([getParts(), getVendors()])
      setParts(partsRes.data || [])
      setVendors(vendorsRes.data || [])
    } catch (err) {
      setError('Failed to load inventory data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = parts.filter((p) => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.category.toLowerCase().includes(search.toLowerCase())
  )

  const savePart = async (e) => {
    e.preventDefault()
    const payload = {
      name: form.name,
      description: form.description,
      category: form.category,
      price: Number(form.price),
      stockQuantity: Number(form.stockQuantity),
      vendorId: Number(form.vendorId)
    }
    try {
        setLoading(true)
        if (editing) await updatePart(editing, payload)
        else await createPart(payload)
        
        setForm({ name: '', description: '', category: '', price: '', stockQuantity: '', vendorId: '' })
        setEditing(null)
        setIsModalOpen(false)
        await load()
    } catch (err) {
        setError('Failed to save part. Please check your inputs.')
        setLoading(false)
    }
  }

  const startEdit = (p) => {
    setEditing(p.id)
    setForm({
      name: p.name,
      description: p.description || '',
      category: p.category,
      price: p.price,
      stockQuantity: p.stockQuantity,
      vendorId: p.vendorId
    })
    setIsModalOpen(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this part from inventory?')) return
    try {
        setLoading(true)
        await deletePart(id)
        await load()
    } catch (err) {
        setError('Failed to delete part.')
        setLoading(false)
    }
  }

  const tableColumns = [
    { 
      header: 'Part Details', 
      accessor: (row) => (
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-orange-500/10 text-orange-500">
            <Package size={18} />
          </div>
          <div>
            <p className="font-bold text-slate-900 dark:text-white leading-tight">{row.name}</p>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{row.category}</p>
          </div>
        </div>
      ) 
    },
    { 
      header: 'Category', 
      accessor: (row) => (
        <div className="flex items-center gap-2">
          <Layers size={14} className="text-slate-400" />
          <span className="text-sm font-medium">{row.category}</span>
        </div>
      ) 
    },
    { header: 'Unit Price', accessor: (row) => <span className="font-bold text-slate-900 dark:text-white">Rs {Number(row.price).toLocaleString()}</span> },
    { 
      header: 'Stock Status', 
      accessor: (row) => {
        const isLow = row.stockQuantity <= 10
        const isCritical = row.stockQuantity <= 5
        return (
          <div className="flex flex-col gap-1">
            <Badge variant={isCritical ? 'danger' : isLow ? 'warning' : 'success'}>
              {row.stockQuantity} Units
            </Badge>
            {isLow && (
              <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1">
                <AlertCircle size={10} /> Low Stock
              </span>
            )}
          </div>
        )
      } 
    },
    { 
      header: 'Vendor', 
      accessor: (row) => (
        <div className="flex items-center gap-2 text-slate-500">
          <Truck size={14} />
          <span className="text-sm">{row.vendor?.name || '—'}</span>
        </div>
      ) 
    },
    { 
      header: 'Actions', 
      accessor: (row) => (
        <div className="flex items-center gap-2">
          <button 
            onClick={() => startEdit(row)}
            className="p-2 hover:bg-orange-50 dark:hover:bg-orange-500/10 text-orange-500 rounded-lg transition-colors"
            title="Edit Part"
          >
            <Edit3 size={16} />
          </button>
          <button 
            onClick={() => handleDelete(row.id)}
            className="p-2 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-rose-500 rounded-lg transition-colors"
            title="Delete Part"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ) 
    }
  ]

  const stats = [
    { label: 'Total Stock', value: parts.length, icon: Package, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Low Stock Items', value: parts.filter(p => p.stockQuantity <= 10).length, icon: TrendingDown, color: 'text-rose-500', bg: 'bg-rose-500/10' },
    { label: 'Categories', value: [...new Set(parts.map(p => p.category))].length, icon: Layers, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Active Vendors', value: vendors.length, icon: Truck, color: 'text-purple-500', bg: 'bg-purple-500/10' }
  ]

  return (
    <Layout 
      title="Parts Inventory" 
      subtitle="View and manage all vehicle parts and stock."
    >
      <div className="space-y-8">
        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <Card key={i} className="py-4 px-6 flex items-center gap-4">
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
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors" size={18} />
            <input 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
              placeholder="Search by part name or category..." 
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-orange-500 transition-all shadow-sm"
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button variant="secondary" icon={Download}>Export CSV</Button>
            <Button icon={Plus} onClick={() => { setEditing(null); setForm({ name: '', description: '', category: '', price: '', stockQuantity: '', vendorId: '' }); setIsModalOpen(true); }}>
              New Part
            </Button>
          </div>
        </div>

        {/* Inventory Table */}
        <Card className="p-0 border-none shadow-xl overflow-hidden">
          <Table 
            columns={tableColumns} 
            data={filtered} 
            loading={loading}
          />
        </Card>
      </div>

      {/* Part Form Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                    {editing ? 'Edit Part' : 'Add New Part'}
                  </h3>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
                    {editing ? `Editing Part ID: ${editing}` : 'Register a new part'}
                  </p>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-400 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={savePart} className="p-6 space-y-4">
                <Input 
                  label="Part Name" 
                  placeholder="e.g. Brake Pads - Front"
                  value={form.name} 
                  onChange={(e) => setForm({ ...form, name: e.target.value })} 
                  required 
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input 
                    label="Category" 
                    placeholder="e.g. Braking System"
                    value={form.category} 
                    onChange={(e) => setForm({ ...form, category: e.target.value })} 
                    required 
                  />
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">Vendor</label>
                    <div className="relative">
                      <select 
                        value={form.vendorId} 
                        onChange={(e) => setForm({ ...form, vendorId: e.target.value })} 
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-orange-500 transition-all appearance-none"
                        required
                      >
                        <option value="">Select Vendor</option>
                        {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input 
                    label="Unit Price (Rs)" 
                    type="number"
                    placeholder="0.00"
                    value={form.price} 
                    onChange={(e) => setForm({ ...form, price: e.target.value })} 
                    required 
                  />
                  <Input 
                    label="Stock Quantity" 
                    type="number"
                    placeholder="0"
                    value={form.stockQuantity} 
                    onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })} 
                    required 
                  />
                </div>
                <div className="pt-4 flex gap-3">
                  <Button 
                    variant="outline" 
                    className="flex-1" 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    className="flex-1" 
                    type="submit" 
                    loading={loading}
                  >
                    {editing ? 'Update Item' : 'Add to Inventory'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Layout>
  )
}

