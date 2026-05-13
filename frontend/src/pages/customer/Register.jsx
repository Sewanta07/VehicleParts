import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UserPlus, Mail, Lock, Phone, MapPin, Car, 
  ChevronRight, ChevronLeft, ShieldCheck, 
  CheckCircle2, AlertCircle, Hash, Calendar, Layers, Settings
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ 
    fullName: '', email: '', password: '', confirmPassword: '', 
    phone: '', address: '', make: '', vehicleNumber: '', model: '', year: '' 
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const nextStep = () => {
    if (step === 1) {
      if (!form.fullName || !form.email || !form.password) return setError('Please fill in all required fields.');
      if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
      if (form.password.length < 6) return setError('Password must be at least 6 characters.');
      setError('');
      setStep(2);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone,
        address: form.address,
        vehicle: {
          make: form.make,
          model: form.model,
          year: form.year ? parseInt(form.year) : 0,
          vehicleNumber: form.vehicleNumber
        }
      };

      const res = await api.post('/auth/register', payload);
      const { token, role, fullName } = res.data;
      login(token, role, fullName);
      navigate('/customer/dashboard');
    } catch (err) {
      setError(err?.response?.data?.message || 'Registration failed. This email or vehicle might already be registered.');
    } finally {
      setLoading(false);
    }
  };

  const strengthScore = (p) => {
    let s = 0;
    if (p.length >= 6) s++; 
    if (p.length >= 10) s++; 
    if (/[A-Z]/.test(p)) s++; 
    if (/[0-9]/.test(p)) s++; 
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  };
  
  const str = strengthScore(form.password);
  const strColors = ['bg-danger', 'bg-warning', 'bg-brand', 'bg-success', 'bg-[#10b981]'];
  const strLabels = ['Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];

  return (
    <div className="flex min-h-screen bg-bg">
      {/* LEFT FORM SECTION (60%) */}
      <div className="w-full lg:w-[60%] flex flex-col p-8 sm:p-12 lg:p-16 overflow-y-auto bg-surface relative z-10">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-12">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand rounded-lg flex items-center justify-center shadow-glow">
              <Settings className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-white text-xl leading-tight">AUTOPARTS</h1>
              <p className="text-[10px] font-bold text-brand tracking-widest uppercase -mt-0.5">PRO SYSTEM</p>
            </div>
          </Link>
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-text-muted text-sm">Already have an account?</span>
            <Link to="/login" className="text-brand font-semibold hover:text-brand-light transition-colors">
              Sign In
            </Link>
          </div>
        </div>

        {/* Form Container */}
        <div className="max-w-md w-full mx-auto my-auto">
          <div className="mb-8">
            <h2 className="text-4xl font-display font-bold text-white tracking-tight">Create Account</h2>
            <div className="flex items-center gap-4 mt-4">
              <div className="flex-1 flex gap-2">
                {[1, 2].map(i => (
                  <div key={i} className={`flex-1 h-1.5 rounded-full transition-all duration-500 ${step >= i ? 'bg-brand shadow-glow' : 'bg-surface-2'}`} />
                ))}
              </div>
              <span className="text-xs font-bold text-text-muted uppercase tracking-wider">Step {step} of 2</span>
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
                <div className="mb-6 p-4 rounded-md bg-danger/10 border border-danger/20 text-danger text-sm font-semibold flex items-center gap-3">
                  <AlertCircle size={18} />
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {step === 1 ? (
                  <div className="space-y-5">
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <UserPlus className="w-5 h-5 text-text-muted" />
                      </div>
                      <input type="text" name="fullName" value={form.fullName} onChange={handleChange} required placeholder="Full Name" className="vps-input w-full pl-11" />
                    </div>
                    
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Mail className="w-5 h-5 text-text-muted" />
                      </div>
                      <input type="email" name="email" value={form.email} onChange={handleChange} required placeholder="Email Address" className="vps-input w-full pl-11" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Phone className="w-5 h-5 text-text-muted" />
                        </div>
                        <input type="text" name="phone" value={form.phone} onChange={handleChange} placeholder="Phone Number" className="vps-input w-full pl-11" />
                      </div>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <MapPin className="w-5 h-5 text-text-muted" />
                        </div>
                        <input type="text" name="address" value={form.address} onChange={handleChange} placeholder="City, Area" className="vps-input w-full pl-11" />
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Lock className="w-5 h-5 text-text-muted" />
                        </div>
                        <input type="password" name="password" value={form.password} onChange={handleChange} required placeholder="Create Password" className="vps-input w-full pl-11" />
                      </div>
                      
                      {form.password && (
                        <div className="px-1">
                          <div className="flex gap-1 mb-1.5">
                            {[0, 1, 2, 3, 4].map(i => (
                              <div key={i} className={`flex-1 h-1 rounded-full transition-all duration-300 ${i < str ? strColors[str-1] : 'bg-surface-2'}`} />
                            ))}
                          </div>
                          <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider">
                            Strength: <span className={str > 0 ? strColors[str-1].replace('bg-', 'text-') : ''}>{strLabels[str-1] || 'Weak'}</span>
                          </div>
                        </div>
                      )}

                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <ShieldCheck className="w-5 h-5 text-text-muted" />
                        </div>
                        <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} required placeholder="Confirm Password" className="vps-input w-full pl-11" />
                      </div>
                    </div>

                    <button type="button" onClick={nextStep} className="vps-button-primary w-full h-12 mt-4 flex items-center justify-center gap-2">
                      Continue to Vehicle Details
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Car className="w-5 h-5 text-text-muted" />
                      </div>
                      <input type="text" name="make" value={form.make} onChange={handleChange} placeholder="Vehicle Make (e.g. Toyota)" className="vps-input w-full pl-11" />
                    </div>

                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Hash className="w-5 h-5 text-text-muted" />
                      </div>
                      <input type="text" name="vehicleNumber" value={form.vehicleNumber} onChange={handleChange} placeholder="License Plate Number" className="vps-input w-full pl-11" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Layers className="w-5 h-5 text-text-muted" />
                        </div>
                        <input type="text" name="model" value={form.model} onChange={handleChange} placeholder="Model (e.g. Camry)" className="vps-input w-full pl-11" />
                      </div>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Calendar className="w-5 h-5 text-text-muted" />
                        </div>
                        <input type="text" name="year" value={form.year} onChange={handleChange} placeholder="Year" className="vps-input w-full pl-11" />
                      </div>
                    </div>

                    <div className="flex gap-4 mt-6">
                      <button type="button" onClick={() => setStep(1)} className="vps-button-secondary w-1/3 h-12 flex items-center justify-center gap-2">
                        <ChevronLeft className="w-5 h-5" /> Back
                      </button>
                      <button type="submit" disabled={loading} className="vps-button-primary flex-1 h-12 flex items-center justify-center gap-2">
                        {loading ? (
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <>Create Account <CheckCircle2 className="w-5 h-5" /></>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </motion.div>
          </AnimatePresence>
          
          <div className="mt-8 text-center sm:hidden">
            <span className="text-text-muted text-sm">Already have an account?</span>
            <Link to="/login" className="text-brand font-semibold hover:text-brand-light ml-2">Sign In</Link>
          </div>
        </div>
      </div>

      {/* RIGHT FEATURE SECTION (40%) */}
      <div className="hidden lg:flex w-[40%] flex-col items-center justify-center relative overflow-hidden bg-gradient-to-br from-[#0d0d0f] to-[#1a1a24] border-l border-border p-12">
        <div className="relative z-10 w-full max-w-sm">
          <div className="w-16 h-16 bg-brand/20 text-brand rounded-2xl flex items-center justify-center mb-8 border border-brand/30">
            <ShieldCheck size={32} />
          </div>
          
          <h3 className="text-3xl font-display font-bold text-white mb-8">Why join <span className="text-brand">AutoParts?</span></h3>
          
          <div className="space-y-6">
            {[
              { icon: <Car size={20} />, title: "Manage Multiple Vehicles", desc: "Keep track of all your cars in one centralized garage." },
              { icon: <Layers size={20} />, title: "Track Service History", desc: "Never lose a maintenance record or invoice again." },
              { icon: <Settings size={20} />, title: "Fast Parts Ordering", desc: "Order genuine parts specific to your vehicle model." },
              { icon: <CheckCircle2 size={20} />, title: "Loyalty Discounts", desc: "Earn points and automatic discounts on future services." }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + (i * 0.1) }}
                className="flex items-start gap-4"
              >
                <div className="mt-1 w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center text-text-muted flex-shrink-0">
                  {feature.icon}
                </div>
                <div>
                  <h4 className="text-white font-bold text-lg leading-tight">{feature.title}</h4>
                  <p className="text-text-muted text-sm mt-1">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
        
        {/* Background decorative elements */}
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-brand/5 blur-[120px] pointer-events-none" />
      </div>
    </div>
  );
}
