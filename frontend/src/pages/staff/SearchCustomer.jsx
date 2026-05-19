import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, User, Phone, Mail, Car, ChevronRight, AlertCircle
} from 'lucide-react';
import StaffLayout from '../../components/StaffLayout';
import { searchCustomersByMode } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import AvatarCircle from '../../components/ui/AvatarCircle';

export default function SearchCustomer() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState('');

  const onSearch = async (e) => {
    if (e) e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    
    setLoading(true);
    setHasSearched(true);
    setError('');
    
    try {
      const maybeId = Number(trimmed);
      const isPhone = /^[+0-9\-\s]{7,}$/.test(trimmed);
      const params = Number.isNaN(maybeId)
        ? (isPhone ? { phone: trimmed } : { query: trimmed })
        : { query: trimmed, customerId: maybeId };
      const res = await searchCustomersByMode(params);
      setResults(res.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to find customers. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <StaffLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Customer Registry</h1>
          <p className="text-muted-foreground mt-1">Find and view customer history, vehicles, and profiles.</p>
        </div>

        {/* Search Bar */}
        <Card className="p-2 border-none shadow-sm bg-gradient-to-r from-card to-muted">
          <form onSubmit={onSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
              <input 
                value={query} 
                onChange={(e) => setQuery(e.target.value)} 
                placeholder="Search by name, phone, email, or vehicle number..." 
                className="w-full pl-12 pr-4 py-3.5 bg-muted border border-border rounded-xl text-base focus:outline-none focus:border-primary transition-all shadow-sm text-foreground"
              />
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="btn-primary sm:px-8 h-[54px] flex items-center justify-center gap-2 text-base"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <><Search size={20} /> Search</>
              )}
            </button>
          </form>
        </Card>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl bg-danger/10 border border-danger/20 text-danger flex items-center gap-3"
          >
            <AlertCircle size={20} className="shrink-0" />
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
                <div className="w-20 h-20 bg-muted border border-border rounded-full flex items-center justify-center mx-auto mb-6 text-muted-foreground">
                  <User size={40} />
                </div>
                <h3 className="text-xl font-bold text-foreground">Search for a customer</h3>
                <p className="text-muted-foreground mt-2">Enter a customer's detail above to browse the registry.</p>
              </motion.div>
            ) : results.length === 0 && !loading ? (
              <motion.div 
                key="no-results"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-20 bg-muted rounded-2xl border border-dashed border-border"
              >
                <div className="w-20 h-20 bg-danger/10 rounded-full flex items-center justify-center mx-auto mb-6 text-danger">
                  <AlertCircle size={40} />
                </div>
                <h3 className="text-xl font-bold text-foreground">No matches found</h3>
                <p className="text-muted-foreground mt-2">We couldn't find any customers matching "{query}".</p>
                <button 
                  className="btn-secondary mt-6" 
                  onClick={() => navigate('/staff/customers/new')}
                >
                  Register New Customer
                </button>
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
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{results.length} customers found</p>
                  <Badge variant="success" size="sm">Search: {query}</Badge>
                </div>
                {results.map((c, i) => (
                  <motion.div key={c.id} variants={item}>
                    <Card 
                      className="group hover:border-primary/50 transition-all cursor-pointer overflow-hidden p-0 bg-card"
                      onClick={() => navigate(`/staff/customers/${c.id}`)}
                    >
                      <div className="flex flex-col md:flex-row items-stretch">
                        {/* Profile Info */}
                        <div className="p-6 flex-1 flex gap-5">
                          <AvatarCircle name={c.fullName} size="xl" className="bg-muted text-foreground border border-border shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors truncate">
                                {c.fullName}
                              </h3>
                              <Badge variant="secondary" size="sm">ID: {c.id}</Badge>
                            </div>
                            <div className="flex flex-wrap gap-x-4 gap-y-2 mt-2">
                              <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                <Mail size={14} className="text-primary" /> {c.email}
                              </span>
                              <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                <Phone size={14} className="text-primary" /> {c.phone}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Vehicle Section */}
                        <div className="bg-muted p-6 md:w-80 border-t md:border-t-0 md:border-l border-border flex flex-col justify-center">
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">Registered Vehicles</p>
                          <div className="space-y-2">
                            {c.vehicles?.length > 0 ? (
                              c.vehicles.map((v, idx) => (
                                <div key={idx} className="flex items-center gap-3 bg-card p-2 rounded-xl border border-border shadow-sm">
                                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                                    <Car size={14} />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs font-bold text-foreground truncate">{v.make} {v.model}</p>
                                    <p className="text-[10px] text-muted-foreground font-mono">{v.vehicleNumber}</p>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium bg-card p-3 rounded-xl border border-border">
                                <AlertCircle size={14} /> No vehicle linked
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Action Area */}
                        <div className="p-4 flex items-center justify-center bg-transparent group-hover:bg-primary/5 transition-colors md:w-16">
                          <ChevronRight size={24} className="text-muted-foreground group-hover:text-primary transition-all group-hover:translate-x-1" />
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
    </StaffLayout>
  );
}
