import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UserPlus, Mail, Lock, Phone, MapPin, Car, 
  ChevronRight, ChevronLeft, ShieldCheck, 
  CheckCircle2, AlertCircle, Hash, Calendar, Layers
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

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
      if (!form.fullName || !form.email || !form.password) return setError('Please complete the primary identification fields.');
      if (form.password !== form.confirmPassword) return setError('Security credentials (passwords) do not match.');
      if (form.password.length < 6) return setError('Security protocol requires at least 6 characters.');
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
      const { token, role, fullName, email: userEmail } = res.data;
      login(token, role, fullName, userEmail);
      navigate('/customer/dashboard');
    } catch (err) {
      setError(err?.response?.data?.message || 'The registration protocol failed. Duplicate records detected.');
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
  const strColors = ['bg-destructive', 'bg-warning', 'bg-primary', 'bg-success', 'bg-success'];
  const strLabels = ['Critical', 'Low', 'Moderate', 'Secure', 'Optimized'];

  return (
    <div className="flex min-h-screen bg-background overflow-hidden">
      {/* Back to Home */}
      <Link to="/" className="fixed top-8 left-8 z-50 flex items-center gap-2 text-muted-foreground hover:text-primary font-bold transition-all group">
        <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/10 group-hover:bg-primary group-hover:text-white transition-all">
          <ChevronLeft size={18} />
        </div>
        <span className="text-sm">Back to Home</span>
      </Link>

      {/* LEFT PANEL: Form (55%) */}
      <div className="w-full lg:w-[55%] flex flex-col justify-center px-6 sm:px-16 lg:px-24 xl:px-32 relative z-10 overflow-y-auto pt-20 pb-10">
        <div className="w-full max-w-md mx-auto">
          {/* Progress Indicator */}
          <div className="mb-12">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-3xl font-bold tracking-tight">Create your account</h1>
              <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest bg-muted px-3 py-1 rounded-full border border-border">
                Step {step} of 2
              </span>
            </div>
            <div className="flex gap-2">
              <div className={`h-1.5 flex-1 rounded-full transition-all duration-700 ${step >= 1 ? 'bg-primary shadow-[0_0_10px_rgba(255,90,31,0.5)]' : 'bg-muted'}`} />
              <div className={`h-1.5 flex-1 rounded-full transition-all duration-700 ${step >= 2 ? 'bg-primary shadow-[0_0_10px_rgba(255,90,31,0.5)]' : 'bg-muted'}`} />
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              {error && (
                <div className="mb-8 p-4 rounded-radius-md bg-destructive/10 border border-destructive/20 text-destructive text-[13px] font-bold flex items-center gap-3">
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
                      value={form.fullName}
                      onChange={handleChange}
                      required
                      placeholder="e.g. John Doe"
                      icon={UserPlus}
                    />
                    
                    <Input
                      label="Email"
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      placeholder="name@example.com"
                      icon={Mail}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="Phone Number"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+1 (555) 000-0000"
                        icon={Phone}
                      />
                      <Input
                        label="Address"
                        name="address"
                        value={form.address}
                        onChange={handleChange}
                        placeholder="City, State"
                        icon={MapPin}
                      />
                    </div>

                    <div className="space-y-3">
                      <Input
                        label="Password"
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        required
                        placeholder="••••••••"
                        icon={Lock}
                      />
                      
                      {form.password && (
                        <div className="px-1">
                          <div className="flex gap-1.5 mb-2">
                            {[0, 1, 2, 3, 4].map(i => (
                              <div key={i} className={`flex-1 h-1 rounded-full transition-all duration-500 ${i < str ? strColors[str-1] : 'bg-muted'}`} />
                            ))}
                          </div>
                          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.15em]">
                            Strength Analysis: <span className={str > 0 ? strColors[str-1].replace('bg-', 'text-') : ''}>{strLabels[str-1] || 'Scanning...'}</span>
                          </div>
                        </div>
                      )}

                      <Input
                        label="Confirm Password"
                        type="password"
                        name="confirmPassword"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        required
                        placeholder="••••••••"
                        icon={ShieldCheck}
                      />
                    </div>

                    <Button type="button" onClick={nextStep} size="xl" icon={ChevronRight} iconPosition="right" className="w-full h-15 shadow-2xl shadow-primary/20 mt-4">
                      Next Step
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="p-6 rounded-radius-lg bg-primary/5 border border-primary/10 mb-8">
                      <p className="text-[13px] font-bold text-primary uppercase tracking-widest mb-2">Technical Information Required</p>
                      <p className="text-sm text-muted-foreground">Registering your primary vehicle allows for precision parts matching and automated service reminders.</p>
                    </div>

                    <Input
                      label="Make (Brand)"
                      name="make"
                      value={form.make}
                      onChange={handleChange}
                      placeholder="e.g. Toyota, Honda, Ford"
                      icon={Car}
                    />

                    <Input
                      label="Vehicle Number"
                      name="vehicleNumber"
                      value={form.vehicleNumber}
                      onChange={handleChange}
                      placeholder="e.g. ABC-1234"
                      icon={Hash}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="Model"
                        name="model"
                        value={form.model}
                        onChange={handleChange}
                        placeholder="e.g. Camry"
                        icon={Layers}
                      />
                      <Input
                        label="Year"
                        name="year"
                        value={form.year}
                        onChange={handleChange}
                        placeholder="e.g. 2020"
                        icon={Calendar}
                      />
                    </div>

                    <div className="flex gap-4 mt-8">
                      <Button type="button" variant="outline" onClick={() => setStep(1)} size="xl" className="w-1/3 h-15">
                        <ChevronLeft size={18} className="mr-1" />
                      </Button>
                      <Button type="submit" loading={loading} size="xl" icon={CheckCircle2} iconPosition="right" className="flex-1 h-15 shadow-2xl shadow-primary/30">
                        Register Account
                      </Button>
                    </div>
                  </div>
                )}
              </form>
            </motion.div>
          </AnimatePresence>
          
          <div className="mt-12 text-center text-muted-foreground text-[13px] font-bold pt-8 border-t border-border">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:underline ml-1">Login here</Link>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: Illustration (45%) */}
      <div className="hidden lg:flex w-[45%] relative bg-slate-950 overflow-hidden">
        {/* Background Image */}
        <img 
          src="/automotive_register_illustration_1778864397470.png" 
          alt="Register Illustration" 
          className="absolute inset-0 w-full h-full object-cover opacity-60 scale-110"
        />
        
        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-l from-slate-950/40 to-transparent" />

        <div className="relative z-10 flex flex-col justify-end p-20 w-full h-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="max-w-md"
          >
            <div className="w-16 h-1.5 bg-primary rounded-full mb-8 shadow-[0_0_15px_rgba(255,90,31,0.8)]" />
            <h2 className="text-5xl font-bold text-white leading-tight mb-8">
              The Hub of <br/> High-Performance.
            </h2>
            
            <div className="space-y-6">
              {[
                { title: "Precision Garage", desc: "Digital twin of your entire vehicle fleet." },
                { icon: ShieldCheck, title: "Service Vault", desc: "Encrypted history of every part and service." },
                { title: "Smart Sourcing", desc: "Automated parts matching with direct inventory." }
              ].map((item, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0 mt-1">
                    <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_rgba(255,90,31,1)]" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-lg leading-none">{item.title}</h4>
                    <p className="text-white/40 text-sm mt-2 font-medium">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
        
        {/* Accent Glow */}
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[150px] translate-x-1/3 translate-y-1/3" />
      </div>
    </div>
  );
}

