import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Car, ArrowRight, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/auth/login', { email: email.trim(), password })
      const { token, role, fullName } = res.data
      login(token, role, fullName)
      if (role === 'Admin') navigate('/admin/dashboard')
      else if (role === 'Staff') navigate('/staff/dashboard')
      else navigate('/customer/dashboard')
    } catch (err) {
      setError(err?.response?.data?.message || 'Invalid email or password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-white dark:bg-slate-950 font-['Inter']">
      {/* Left Panel: Visual/Branding */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-slate-900"
      >
        {/* Animated background elements */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-orange-500/20 blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[120px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-[0.03] pointer-events-none" 
               style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        </div>

        <div className="relative z-10 w-full flex flex-col justify-center px-16 xl:px-24">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center gap-3 mb-10"
          >
            <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
              <Car className="text-white" size={26} />
            </div>
            <span className="text-2xl font-black text-white tracking-tight">Vehicle<span className="text-primary">Parts</span></span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-5xl xl:text-6xl font-extrabold text-white leading-[1.1] mb-6"
          >
            Vehicle <br/>
            Business.
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-lg text-slate-400 max-w-lg mb-12 leading-relaxed"
          >
            The all-in-one platform for vehicle parts, inventory, sales, and service management. 
            Streamlined for professionals, designed for growth.
          </motion.p>

          <div className="grid grid-cols-2 gap-8">
            {[
              { label: 'Real-time Inventory', desc: 'Auto-stock updates' },
              { label: 'Smart Billing', desc: 'Instant GST invoices' },
              { label: 'AI Predictions', desc: 'Demand forecasting' },
              { label: 'Customer CRM', desc: 'Service history tracking' }
            ].map((feature, i) => (
              <motion.div 
                key={feature.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + (i * 0.1) }}
                className="flex flex-col gap-1"
              >
                <div className="flex items-center gap-2 text-white font-bold text-sm">
                  <ShieldCheck size={16} className="text-primary" />
                  {feature.label}
                </div>
                <div className="text-xs text-slate-500">{feature.desc}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Right Panel: Login Form */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-12 md:px-16 lg:px-20 xl:px-32 relative">
        <div className="max-w-md w-full mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Sign In</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-10 font-medium">
              Welcome back! Please enter your details.
            </p>

            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 text-red-600 dark:text-red-400 text-sm font-semibold flex items-center gap-3"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <Input
                label="Email Address"
                type="email"
                placeholder="admin@vehicleparts.com"
                icon={Mail}
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
              
              <div className="space-y-1">
                <Input
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  icon={Lock}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
                <div className="flex justify-end">
                  <Link to="/forgot-password" size="sm" className="text-xs font-bold text-primary hover:text-primary-hover transition-colors">
                    Forgot Password?
                  </Link>
                </div>
              </div>

              <div className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    id="remember" 
                    className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary" 
                  />
                <label htmlFor="remember" className="text-sm font-medium text-slate-600 dark:text-slate-400 cursor-pointer">
                  Remember me for 30 days
                </label>
              </div>

              <Button 
                type="submit" 
                className="w-full py-4 text-base" 
                loading={loading}
                icon={ArrowRight}
                iconPosition="right"
              >
                Sign In
              </Button>
            </form>

            <div className="mt-10 pt-10 border-t border-slate-100 dark:border-slate-800 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                New customer?{' '}
                <Link to="/customer/register" className="text-primary font-bold hover:underline decoration-2 underline-offset-4">
                  Register here
                </Link>
              </p>
            </div>
          </motion.div>
        </div>

        {/* Floating background decorations */}
        <div className="absolute top-10 right-10 w-32 h-32 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-40 h-40 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
      </div>
    </div>
  )
}

export default Login
