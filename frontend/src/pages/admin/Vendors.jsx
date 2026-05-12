import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Truck, 
  UserPlus, 
  Search, 
  Mail, 
  Phone, 
  MapPin, 
  User, 
  Edit3, 
  Trash2, 
  ExternalLink,
  Plus,
  X,
  CheckCircle2,
  AlertCircle,
  Briefcase
} from 'lucide-react'
import Layout from '../../components/Layout'
import { createVendor, deleteVendor, getVendors, updateVendor } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function Vendors() {
  const { user } = useAuth()
  const [vendors, setVendors] = useState([])
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', contactPerson: '', phone: '', email: '', address: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    try {
      setLoading(true)
      const res = await getVendors()
      setVendors(res.data || [])
    } catch (err) {
      setError('System could not synchronize supplier records.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = vendors.filter((v) => 
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    v.contactPerson.toLowerCase().includes(search.toLowerCase())
  )

  const saveVendor = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      if (editing) await updateVendor(editing, form)
      else await createVendor(form)
      
      setForm({ name: '', contactPerson: '', phone: '', email: '', address: '' })
      setEditing(null)
      setShowModal(false)
      await load()
    } catch (err) {
      setError('Database transaction failure during supplier update.')
      setLoading(false)
    }
  }

  const startEdit = (v) => {
    setEditing(v.id)
    setForm({
      name: v.name,
      contactPerson: v.contactPerson,
      phone: v.phone,
      email: v.email,
      address: v.address
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you certain you wish to terminate this supplier relationship?')) return
    try {
      setLoading(true)
      await deleteVendor(id)
      await load()
    } catch (err) {
      setError('System could not execute supplier deletion.')
      setLoading(false)
    }
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  }

  return (
    <Layout 
      title="Strategic Partners" 
      subtitle="Manage global supplier relationships, contact protocols, and fulfillment logistics."
    >
      <div className="space-y-8">
        {/* Toolbar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="relative w-full md:w-96 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors" size={18} />
            <input 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
              placeholder="Search by vendor or contact..." 
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-orange-500 transition-all shadow-sm"
            />
          </div>
          <Button 
            icon={Plus} 
            onClick={() => {
              setEditing(null)
              setForm({ name: '', contactPerson: '', phone: '', email: '', address: '' })
              setShowModal(true)
            }}
            className="shadow-lg shadow-orange-500/20"
          >
            Onboard Supplier
          </Button>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 text-rose-500 flex items-center gap-3">
            <AlertCircle size={20} />
            <p className="text-sm font-bold">{error}</p>
          </div>
        )}

        {/* Vendor Grid */}
        <motion.div 
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filtered.map(v => (
            <motion.div key={v.id} variants={item}>
              <Card className="p-0 overflow-hidden border-none shadow-xl group h-full flex flex-col">
                {/* Card Header */}
                <div className="p-6 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 border-b border-slate-100 dark:border-slate-800 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-600 flex items-center justify-center font-black text-lg">
                    {v.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-black text-slate-900 dark:text-white truncate">{v.name}</h3>
                    <Badge variant="secondary" className="mt-1">Active Partner</Badge>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 space-y-4 flex-1">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
                      <User size={14} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Key Liaison</p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">{v.contactPerson}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
                      <Phone size={14} />
                    </div>
                    <div className="flex-1">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Direct Line</p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">{v.phone}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
                      <MapPin size={14} />
                    </div>
                    <div className="flex-1">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Logistics Hub</p>
                      <p className="text-xs text-slate-500 font-medium leading-tight line-clamp-1">{v.address || 'Location Unspecified'}</p>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="p-4 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex gap-2">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    icon={Edit3} 
                    className="flex-1"
                    onClick={() => startEdit(v)}
                  >
                    Edit
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    icon={Trash2} 
                    className="text-rose-500 border-rose-500/20 hover:bg-rose-500/10"
                    onClick={() => handleDelete(v.id)}
                  />
                </div>
              </Card>
            </motion.div>
          ))}

          {filtered.length === 0 && !loading && (
            <div className="col-span-full text-center py-24">
              <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                <Briefcase size={24} />
              </div>
              <p className="text-sm font-bold text-slate-400 italic">No supply partners found in registry.</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-xl"
            >
              <Card className="p-8 border-none shadow-2xl overflow-visible">
                <button 
                  onClick={() => setShowModal(false)}
                  className="absolute -top-2 -right-2 w-8 h-8 bg-white dark:bg-slate-800 rounded-full shadow-lg flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors border border-slate-100 dark:border-slate-800"
                >
                  <X size={16} />
                </button>
                
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-12 h-12 rounded-2xl bg-orange-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/20">
                    <Truck size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white leading-none">
                      {editing ? 'Update Partner' : 'Onboard Partner'}
                    </h3>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Supplier Credentials</p>
                  </div>
                </div>

                <form onSubmit={saveVendor} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input 
                      label="Vendor Name"
                      placeholder="e.g. Global Parts Ltd."
                      icon={Briefcase}
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                    <Input 
                      label="Contact Person"
                      placeholder="e.g. John Doe"
                      icon={User}
                      required
                      value={form.contactPerson}
                      onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                    />
                    <Input 
                      label="Primary Contact Line"
                      placeholder="+1 (555) 000-0000"
                      icon={Phone}
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                    <Input 
                      label="Official Communication"
                      placeholder="sales@vendor.com"
                      icon={Mail}
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  
                  <Input 
                    label="Corporate Logistics Address"
                    placeholder="Full physical location"
                    icon={MapPin}
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />

                  <div className="pt-4 flex gap-3">
                    <Button 
                      type="submit" 
                      className="flex-1" 
                      loading={loading}
                      icon={CheckCircle2}
                    >
                      {editing ? 'Update Registry' : 'Finalize Onboarding'}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setShowModal(false)}
                      className="px-8"
                    >
                      Cancel
                    </Button>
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

