import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  UserPlus, 
  Mail, 
  Lock, 
  Phone, 
  MapPin, 
  Car, 
  ChevronRight, 
  ChevronLeft,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Hash,
  Calendar,
  Layers,
  ArrowRight
} from 'lucide-react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function Register() {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ 
    fullName:'', 
    email:'', 
    password:'', 
    confirmPassword:'', 
    phone:'', 
    address:'', 
    vehicleName:'', 
    vehicleNumber:'', 
    model:'', 
    year:'' 
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const nextStep = () => {
    if (step === 1) {
      if (!form.fullName || !form.email || !form.password) return setError('Please fill in all required fields.')
      if (form.password !== form.confirmPassword) return setError('Passwords do not match.')
      if (form.password.length < 6) return setError('Password must be at least 6 characters.')
      setError('')
      setStep(2)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/auth/register', {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone,
        address: form.address,
        vehicleName: form.vehicleName,
        vehicleNumber: form.vehicleNumber,
        model: form.model,
        year: form.year
      })
      const { token, role, fullName } = res.data
      login(token, role, fullName)
      navigate('/customer/dashboard')
    } catch (err) {
      setError(err?.response?.data?.message || 'Registration failed. This email or vehicle might already be registered.')
    } finally {
      setLoading(false)
    }
  }

  const strengthScore = (p) => {
    let s = 0
    if (p.length >= 6) s++; 
    if (p.length >= 10) s++; 
    if (/[A-Z]/.test(p)) s++; 
    if (/[0-9]/.test(p)) s++; 
    if (/[^A-Za-z0-9]/.test(p)) s++
    return s
  }
  
  const str = strengthScore(form.password)
  const strColors = ['bg-rose-500', 'bg-orange-500', 'bg-amber-500', 'bg-emerald-500', 'bg-blue-500']
  const strLabels = ['Weak', 'Fair', 'Moderate', 'Strong', 'Very Strong']

  return (
    <div className="flex min-h-screen bg-white dark:bg-slate-950 overflow-hidden font-sans">
      {/* Left Branding Section */}
      <div className="hidden lg:flex lg:flex-1 relative bg-slate-900 overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-600/20 via-slate-900 to-slate-900 z-10" />
        
        {/* Animated Background Elements */}
        <div className="absolute top-0 right-0 w-full h-full opacity-30 z-0">
          <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-orange-600/10 blur-[120px] animate-pulse" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] rounded-full bg-blue-600/10 blur-[100px] animate-pulse delay-700" />
        </div>

        <div className="relative z-20 max-w-md w-full space-y-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-20 h-20 rounded-3xl bg-gradient-to-br from-orange-500 to-rose-600 flex items-center justify-center shadow-2xl shadow-orange-500/20 ring-1 ring-white/20"
          >
            <UserPlus size={40} className="text-white" />
          </motion.div>

          <div className="space-y-6">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl font-black text-white tracking-tighter leading-[1.1]"
            >
              Take Care of Your <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-rose-400">Vehicle</span> <br/>
              with Ease.
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg text-slate-400 font-medium leading-relaxed"
            >
              Join our community of vehicle owners. Easy part orders, 
              service scheduling, and vehicle health tracking—all in one place.
            </motion.p>
          </div>

          <div className="grid grid-cols-2 gap-6 pt-12 border-t border-white/5">
            {[
              { label: 'Active Fleet', value: '12K+' },
              { label: 'Global Vendors', value: '450+' }
            ].map((stat, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 + i * 0.1 }}
              >
                <p className="text-sm font-black text-white tracking-widest uppercase mb-1">{stat.label}</p>
                <p className="text-3xl font-black text-orange-500">{stat.value}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Form Section */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 md:p-20 relative bg-white dark:bg-slate-950">
        <div className="w-full max-w-[440px] space-y-10">
          <div className="space-y-3">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2"
            >
              <div className="w-8 h-1 bg-orange-500 rounded-full" />
              <span className="text-[10px] font-black text-orange-500 uppercase tracking-[0.2em]">Sign Up</span>
            </motion.div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Create Account</h2>
            <div className="flex items-center gap-4">
              <div className="flex-1 flex gap-1.5">
                {[1, 2].map(i => (
                  <div key={i} className={`flex-1 h-1 rounded-full transition-all duration-500 ${step >= i ? 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.4)]' : 'bg-slate-100 dark:bg-slate-800'}`} />
                ))}
              </div>
              <span className="text-[10px] font-black text-slate-400 uppercase whitespace-nowrap">Step {step} of 2</span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {error && (
                <div className="mb-8 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center gap-3 text-xs font-bold animate-shake">
                  <AlertCircle size={18} />
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {step === 1 ? (
                  <div className="space-y-6">
                    <Input 
                      label="Full Name" 
                      name="fullName" 
                      placeholder="e.g. John Doe" 
                      icon={UserPlus}
                      value={form.fullName} 
                      onChange={handleChange} 
                      required 
                    />
                    <Input 
                      label="Email Address" 
                      name="email" 
                      type="email" 
                      placeholder="john@example.com" 
                      icon={Mail}
                      value={form.email} 
                      onChange={handleChange} 
                      required 
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <Input 
                        label="Phone Number" 
                        name="phone" 
                        placeholder="98XXXXXXXX" 
                        icon={Phone}
                        value={form.phone} 
                        onChange={handleChange} 
                      />
                      <Input 
                        label="Address" 
                        name="address" 
                        placeholder="City, Sector" 
                        icon={MapPin}
                        value={form.address} 
                        onChange={handleChange} 
                      />
                    </div>
                    <div className="space-y-4">
                      <Input 
                        label="Create Password" 
                        name="password" 
                        type="password" 
                        placeholder="Minimum 6 characters" 
                        icon={Lock}
                        value={form.password} 
                        onChange={handleChange} 
                        required 
                      />
                      {form.password && (
                        <div className="px-1 space-y-2">
                          <div className="flex gap-1">
                            {[0, 1, 2, 3, 4].map(i => (
                              <div key={i} className={`flex-1 h-1 rounded-full transition-all duration-300 ${i < str ? strColors[str-1] : 'bg-slate-100 dark:bg-slate-800'}`} />
                            ))}
                          </div>
                          <div className="flex justify-between items-center">
                            <span className={`text-[9px] font-black uppercase tracking-widest ${str > 0 ? 'text-' + strColors[str-1].split('-')[1] + '-500' : 'text-slate-400'}`}>
                              Password Strength: {strLabels[str-1] || 'Weak'}
                            </span>
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Strength Verified</span>
                          </div>
                        </div>
                      )}
                      <Input 
                        label="Confirm Password" 
                        name="confirmPassword" 
                        type="password" 
                        placeholder="Confirm your password" 
                        icon={ShieldCheck}
                        value={form.confirmPassword} 
                        onChange={handleChange} 
                        required 
                      />
                    </div>
                    <Button 
                      type="button" 
                      onClick={nextStep} 
                      className="w-full py-4 text-sm font-black uppercase tracking-[0.2em] shadow-xl shadow-orange-500/20 group"
                      icon={ArrowRight}
                    >
                      Continue
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <Input 
                      label="Vehicle Name" 
                      name="vehicleName" 
                      placeholder="e.g. Model X Plaid" 
                      icon={Car}
                      value={form.vehicleName} 
                      onChange={handleChange} 
                    />
                    <Input 
                      label="Plate Number" 
                      name="vehicleNumber" 
                      placeholder="Registration Number" 
                      icon={Hash}
                      value={form.vehicleNumber} 
                      onChange={handleChange} 
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <Input 
                        label="Model" 
                        name="model" 
                        placeholder="Trim / Spec" 
                        icon={Layers}
                        value={form.model} 
                        onChange={handleChange} 
                      />
                      <Input 
                        label="Year" 
                        name="year" 
                        placeholder="20XX" 
                        icon={Calendar}
                        value={form.year} 
                        onChange={handleChange} 
                      />
                    </div>
                    <div className="flex gap-4 pt-4">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setStep(1)} 
                        className="flex-1 py-4 text-[10px] font-black uppercase tracking-widest"
                        icon={ChevronLeft}
                      >
                        Back
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={loading} 
                        className="flex-[2] py-4 text-[10px] font-black uppercase tracking-widest shadow-xl shadow-orange-500/20"
                        loading={loading}
                        icon={CheckCircle2}
                      >
                        Register
                      </Button>
                    </div>
                  </div>
                )}
              </form>
            </motion.div>
          </AnimatePresence>

          <div className="pt-8 border-t border-slate-100 dark:border-slate-800 text-center">
            <p className="text-xs font-bold text-slate-500">
              Already integrated into the system? <br/>
              <Link to="/login" className="inline-flex items-center gap-1.5 text-orange-500 hover:text-orange-600 transition-colors font-black uppercase tracking-widest mt-2">
                Sign In <ChevronRight size={14} />
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

