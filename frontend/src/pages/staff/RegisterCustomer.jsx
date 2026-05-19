import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  UserPlus, 
  User, 
  Mail, 
  Lock, 
  Phone, 
  MapPin, 
  Car, 
  Hash, 
  Calendar,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck
} from 'lucide-react'
import Layout from '../../components/Layout'
import { registerCustomerWithVehicle } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function RegisterCustomer() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    vehicleMake: '',
    vehicleModel: '',
    vehicleYear: '',
    vehicleNumber: ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(''); setSuccess('')
    try {
      await registerCustomerWithVehicle({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim(),
        address: form.address.trim(),
        vehicles: [{
          make: form.vehicleMake.trim(),
          model: form.vehicleModel.trim(),
          year: Number(form.vehicleYear),
          vehicleNumber: form.vehicleNumber.trim()
        }]
      })
      setSuccess(`Customer "${form.fullName.trim()}" has been successfully registered.`)
      setForm({
        fullName: '',
        email: '',
        password: '',
        phone: '',
        address: '',
        vehicleMake: '',
        vehicleModel: '',
        vehicleYear: '',
        vehicleNumber: ''
      })
    } catch (err) { 
      setError(err?.response?.data?.message || 'Registration failed. This email or vehicle number might already exist.') 
    }
    finally { setLoading(false) }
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
      title="Register New Customer" 
      subtitle="Add a new customer and their vehicle."
    >
      <div className="max-w-4xl mx-auto">
        <motion.div 
          variants={container}
          initial="hidden"
          animate="show"
          className="space-y-8"
        >
          <AnimatePresence mode="wait">
            {success && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="p-6 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col items-center text-center gap-4"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20">
                  <CheckCircle2 size={32} />
                </div>
                <div>
                  <h3 className="text-xl font-black text-emerald-600">Registration Complete!</h3>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mt-1">{success}</p>
                </div>
                <div className="flex gap-3 mt-2">
                  <Button size="sm" onClick={() => setSuccess('')}>Add Another</Button>
                  <Button variant="outline" size="sm" onClick={() => window.location.href = '/staff/create-invoice'}>Create Invoice</Button>
                </div>
              </motion.div>
            )}

            {error && (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 text-rose-500 flex items-center gap-3"
              >
                <AlertCircle size={20} />
                <p className="text-sm font-bold">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} autoComplete="off" className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Customer Information */}
            <motion.div variants={item}>
              <Card 
                title="Customer Profile" 
                subtitle="Personal and contact information"
                className="h-full border-none shadow-xl"
              >
                <div className="space-y-4 mt-6">
                  <Input 
                    label="Full Name" 
                    name="fullName"
                    placeholder="e.g. John Doe"
                    value={form.fullName} 
                    onChange={handleChange} 
                    icon={User}
                    required 
                  />
                  <Input 
                    label="Email Address" 
                    name="email"
                    type="email"
                    placeholder="john@example.com"
                    value={form.email} 
                    onChange={handleChange} 
                    icon={Mail}
                    autoComplete="off"
                    required 
                  />
                  <Input 
                    label="Password" 
                    name="password"
                    type="password"
                    placeholder="Min. 6 characters"
                    value={form.password} 
                    onChange={handleChange} 
                    icon={Lock}
                    minLength={6}
                    autoComplete="new-password"
                    required 
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input 
                      label="Phone" 
                      name="phone"
                      placeholder="98XXXXXXXX"
                      value={form.phone} 
                      onChange={handleChange} 
                      icon={Phone}
                      required 
                    />
                    <Input 
                      label="Address" 
                      name="address"
                      placeholder="City, District"
                      value={form.address} 
                      onChange={handleChange} 
                      icon={MapPin}
                      required 
                    />
                  </div>
                </div>
              </Card>
            </motion.div>

            {/* Vehicle Information */}
            <motion.div variants={item} className="space-y-8">
              <Card 
                title="Vehicle Registry" 
                subtitle="Enter vehicle details"
                className="border-none shadow-xl"
              >
                <div className="space-y-4 mt-6">
                  <div className="grid grid-cols-2 gap-4">
                    <Input 
                      label="Make" 
                      name="vehicleMake"
                      placeholder="Toyota"
                      value={form.vehicleMake} 
                      onChange={handleChange} 
                      icon={ShieldCheck}
                      required 
                    />
                    <Input 
                      label="Model" 
                      name="vehicleModel"
                      placeholder="Corolla"
                      value={form.vehicleModel} 
                      onChange={handleChange} 
                      icon={Car}
                      required 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Input 
                      label="Year" 
                      name="vehicleYear"
                      type="number"
                      placeholder="2022"
                      value={form.vehicleYear} 
                      onChange={handleChange} 
                      icon={Calendar}
                      required 
                    />
                    <Input 
                      label="Plate Number" 
                      name="vehicleNumber"
                      placeholder="BA 1 PA 2345"
                      value={form.vehicleNumber} 
                      onChange={handleChange} 
                      icon={Hash}
                      required 
                    />
                  </div>
                  <div className="p-4 rounded-2xl bg-orange-500/5 border border-orange-500/10 mt-4">
                    <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest mb-1">Information</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                      Registering a vehicle now allows for immediate servicing and part matching history.
                    </p>
                  </div>
                </div>
              </Card>

            </motion.div>
          </form>

          {/* Submit Button Section - Moved outside grid for visibility */}
          <motion.div variants={item} className="max-w-md mx-auto pt-4 pb-12">
            <Button 
              type="submit" 
              size="lg"
              onClick={handleSubmit}
              className="w-full h-16 text-lg shadow-2xl shadow-orange-500/20" 
              disabled={loading}
              loading={loading}
              icon={UserPlus}
            >
              Register Customer
            </Button>
            <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-4">
              By registering, the customer agrees to the service terms
            </p>
          </motion.div>
        </motion.div>
      </div>
    </Layout>
  )
}

