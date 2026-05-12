import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Search, 
  User, 
  Phone, 
  Mail, 
  Car, 
  History, 
  ChevronRight,
  UserCheck,
  AlertCircle,
  Hash
} from 'lucide-react'
import Layout from '../../components/Layout'
import { searchCustomersByMode } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function SearchCustomer() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [error, setError] = useState('')

  const onSearch = async (e) => {
    if (e) e.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) return
    
    setLoading(true)
    setHasSearched(true)
    setError('')
    
    try {
      const maybeId = Number(trimmed)
      const params = Number.isNaN(maybeId)
        ? { query: trimmed }
        : { query: trimmed, customerId: maybeId }
      const res = await searchCustomersByMode(params)
      setResults(res.data || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to find customers. Please try again.')
    } finally {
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
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  }

  return (
    <Layout 
      title="Search Customers" 
      subtitle="Find and view customer history, vehicles, and profiles."
    >
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Search Header */}
        <Card className="p-2 border-none shadow-2xl bg-gradient-to-r from-orange-500/5 to-rose-500/5">
          <form onSubmit={onSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors" size={20} />
              <input 
                value={query} 
                onChange={(e) => setQuery(e.target.value)} 
                placeholder="Search by name, phone, email, or vehicle number..." 
                className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-base focus:outline-none focus:border-orange-500 transition-all shadow-sm"
              />
            </div>
            <Button 
              type="submit"
              size="lg"
              loading={loading}
              className="sm:px-8 h-[54px]"
              icon={Search}
            >
              Search
            </Button>
          </form>
        </Card>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 text-rose-500 flex items-center gap-3"
          >
            <AlertCircle size={20} />
            <p className="text-sm font-bold">{error}</p>
          </motion.div>
        )}

        {/* Results Section */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {!hasSearched ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-20"
              >
                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-400">
                  <User size={40} />
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">Search for a customer</h3>
                <p className="text-slate-500 mt-2">Enter a customer's detail above to browse the registry.</p>
              </motion.div>
            ) : results.length === 0 && !loading ? (
              <motion.div 
                key="no-results"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800"
              >
                <div className="w-20 h-20 bg-rose-100 dark:bg-rose-900/20 rounded-full flex items-center justify-center mx-auto mb-6 text-rose-500">
                  <AlertCircle size={40} />
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">No matches found</h3>
                <p className="text-slate-500 mt-2">We couldn't find any customers matching "{query}".</p>
                <Button variant="outline" className="mt-6" onClick={() => navigate('/staff/register-customer')}>Register New Customer</Button>
              </motion.div>
            ) : (
              <motion.div 
                key="results"
                variants={container}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 gap-4"
              >
                <div className="flex items-center justify-between px-2 mb-2">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{results.length} customers found</p>
                  <Badge variant="success" size="sm">{query}</Badge>
                </div>
                {results.map((c, i) => (
                  <motion.div key={c.id} variants={item}>
                    <Card 
                      className="group hover:border-orange-500/50 transition-all cursor-pointer overflow-hidden p-0"
                      onClick={() => navigate(`/staff/customer/${c.id}/history`)}
                    >
                      <div className="flex flex-col md:flex-row items-stretch">
                        {/* Profile Info */}
                        <div className="p-6 flex-1 flex gap-5">
                          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center text-slate-900 dark:text-white text-xl font-black shadow-inner">
                            {c.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-orange-500 transition-colors truncate">
                                {c.fullName}
                              </h3>
                              <Badge variant="secondary" size="sm">ID: {c.id}</Badge>
                            </div>
                            <div className="flex flex-wrap gap-x-4 gap-y-1">
                              <span className="flex items-center gap-1.5 text-sm text-slate-500">
                                <Mail size={14} className="text-orange-500" /> {c.email}
                              </span>
                              <span className="flex items-center gap-1.5 text-sm text-slate-500">
                                <Phone size={14} className="text-orange-500" /> {c.phone}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Vehicle Section */}
                        <div className="bg-slate-50 dark:bg-slate-900/50 p-6 md:w-80 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 flex flex-col justify-center">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Registered Vehicles</p>
                          <div className="space-y-2">
                            {c.vehicles?.length > 0 ? (
                              c.vehicles.map((v, idx) => (
                                <div key={idx} className="flex items-center gap-3 bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                                  <div className="p-1.5 rounded-lg bg-orange-500/10 text-orange-500">
                                    <Car size={14} />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{v.make} {v.model}</p>
                                    <p className="text-[10px] text-slate-500 font-mono">{v.vehicleNumber}</p>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                                <AlertCircle size={14} /> No vehicle linked
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Action Area */}
                        <div className="p-4 flex items-center justify-center bg-orange-500/0 group-hover:bg-orange-500/5 transition-colors md:w-16">
                          <ChevronRight size={24} className="text-slate-300 group-hover:text-orange-500 group-hover:translate-x-1 transition-all" />
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  )
}

