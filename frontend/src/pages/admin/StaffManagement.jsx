import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Users, 
  UserPlus, 
  Search, 
  Mail, 
  ShieldCheck, 
  ShieldAlert, 
  Clock, 
  MoreVertical, 
  X,
  Lock,
  User,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'
import Layout from '../../components/Layout'
import { activateStaffUser, createStaffUser, deactivateStaffUser, getStaffUsers } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Table from '../../components/ui/Table'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function StaffManagement() {
  const { user } = useAuth()
  const [staff, setStaff] = useState([])
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ fullName: '', email: '', password: 'Staff@123' })
  const [showCreate, setShowCreate] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    try {
      setLoading(true)
      const res = await getStaffUsers()
      setStaff(res.data || [])
    } catch (err) {
      setError('Failed to load staff records.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = staff.filter((s) =>
    s.fullName.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  )

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      await createStaffUser(form)
      setForm({ fullName: '', email: '', password: 'Staff@123' })
      setShowCreate(false)
      await load()
    } catch (err) {
      setError('Could not create staff account.')
      setLoading(false)
    }
  }

  const handleStatusToggle = async (id, isActive) => {
    try {
      setLoading(true)
      if (isActive) await deactivateStaffUser(id)
      else await activateStaffUser(id)
      await load()
    } catch (err) {
      setError(`Failed to ${isActive ? 'deactivate' : 'activate'} account.`)
      setLoading(false)
    }
  }

  const tableColumns = [
    { 
      header: 'Staff Member', 
      accessor: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 font-black text-xs shadow-inner uppercase">
            {row.fullName.charAt(0)}
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-slate-900 dark:text-white leading-tight">{row.fullName}</span>
            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">System Staff</span>
          </div>
        </div>
      ) 
    },
    { 
      header: 'Email / Access', 
      accessor: (row) => (
        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <Mail size={12} className="text-orange-500" />
          {row.email}
        </div>
      ) 
    },
    { 
      header: 'Status', 
      accessor: (row) => (
        <Badge variant={row.isActive ? 'success' : 'danger'}>
          {row.isActive ? 'Active Access' : 'Suspended'}
        </Badge>
      ) 
    },
    { 
      header: 'Onboarding', 
      accessor: (row) => (
        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
          <Clock size={12} />
          {new Date(row.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
      ) 
    },
    { 
      header: 'Operations', 
      accessor: (row) => (
        <div className="flex items-center gap-2">
          <Button 
            variant={row.isActive ? 'outline' : 'secondary'} 
            size="sm" 
            icon={row.isActive ? ShieldAlert : ShieldCheck}
            onClick={() => handleStatusToggle(row.id, row.isActive)}
            className={row.isActive ? 'text-rose-500 border-rose-500/20' : 'text-emerald-500 bg-emerald-500/10'}
          >
            {row.isActive ? 'Suspend' : 'Reinstate'}
          </Button>
        </div>
      ) 
    }
  ]

  return (
    <Layout 
      title="Staff Management" 
      subtitle="Manage staff accounts, permissions, and security."
    >
      <div className="space-y-8">
        {/* Header Toolbar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="relative w-full md:w-96 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors" size={18} />
            <input 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
              placeholder="Search by name or identity..." 
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-orange-500 transition-all shadow-sm"
            />
          </div>
          <Button 
            icon={UserPlus} 
            onClick={() => setShowCreate(true)}
            className="shadow-lg shadow-orange-500/20"
          >
            Add Staff Member
          </Button>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 text-rose-500 flex items-center gap-3">
            <AlertCircle size={20} />
            <p className="text-sm font-bold">{error}</p>
          </div>
        )}

        <Card className="p-0 border-none shadow-2xl overflow-hidden">
          <Table 
            columns={tableColumns} 
            data={filtered} 
            loading={loading}
          />
          {!loading && filtered.length === 0 && (
            <div className="text-center py-24">
              <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                <Users size={24} />
              </div>
              <p className="text-sm font-bold text-slate-400 italic">No staff members match the query.</p>
            </div>
          )}
        </Card>
      </div>

      {/* Creation Modal */}
      <AnimatePresence>
        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreate(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg"
            >
              <Card className="p-8 border-none shadow-2xl overflow-visible">
                <button 
                  onClick={() => setShowCreate(false)}
                  className="absolute -top-2 -right-2 w-8 h-8 bg-white dark:bg-slate-800 rounded-full shadow-lg flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors border border-slate-100 dark:border-slate-800"
                >
                  <X size={16} />
                </button>
                
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-12 h-12 rounded-2xl bg-orange-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/20">
                    <UserPlus size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white leading-none">Onboard Staff</h3>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Register new system user</p>
                  </div>
                </div>

                <form onSubmit={handleCreate} className="space-y-6">
                  <Input 
                    label="Full Name"
                    placeholder="e.g. Robert Wilson"
                    icon={User}
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  />
                  <Input 
                    label="Email Address"
                    placeholder="staff@autopartspro.systems"
                    icon={Mail}
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                  <Input 
                    label="Password"
                    placeholder="Security Key"
                    icon={Lock}
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />

                  <div className="pt-4 flex gap-3">
                    <Button 
                      type="submit" 
                      className="flex-1" 
                      loading={loading}
                      icon={CheckCircle2}
                    >
                      Create Account
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setShowCreate(false)}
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

