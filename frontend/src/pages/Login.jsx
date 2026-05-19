import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Car, ArrowRight, ChevronLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api, { resendVerificationEmail } from '../services/api';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [verificationResent, setVerificationResent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setVerificationResent(false);
    try {
      const res = await api.post('/auth/login', { email: email.trim(), password });
      const { token, role, fullName, email: userEmail } = res.data;
      login(token, role, fullName, userEmail);
      if (role === 'Admin') navigate('/admin/dashboard');
      else if (role === 'Staff') navigate('/staff/dashboard');
      else navigate('/customer/dashboard');
    } catch (err) {
      setError(err?.response?.data?.message || 'The credentials you entered are incorrect.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setResendLoading(true);
    setError('');
    try {
      await resendVerificationEmail({ email: email.trim() });
      setVerificationResent(true);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to resend verification link right now.');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-background overflow-hidden">
      {/* Back to Home */}
      <Link to="/" className="fixed top-8 left-8 z-50 flex items-center gap-2 text-muted-foreground hover:text-primary font-bold transition-all group">
        <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/10 group-hover:bg-primary group-hover:text-white transition-all">
          <ChevronLeft size={18} />
        </div>
        <span className="text-sm">Back to Home</span>
      </Link>

      {/* LEFT PANEL: Form (50%) */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 sm:px-16 lg:px-24 xl:px-32 relative z-10">
        <div className="w-full max-w-md mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {/* Logo */}
            <div className="flex items-center gap-3 mb-12">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#FF5A1F', boxShadow: '0 4px 16px rgba(255,90,31,0.35)' }}>
                <Car className="text-white" size={22} strokeWidth={2.5} />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight leading-none">VEHICLE<span style={{ color: '#FF5A1F' }}>PARTS</span></span>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Management</span>
              </div>
            </div>

            <div className="mb-10">
              <h1 className="text-4xl font-bold text-foreground leading-tight tracking-tight">Welcome Back.</h1>
              <p className="text-muted-foreground mt-3 font-medium">Access your automotive ecosystem with precision.</p>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 p-4 rounded-radius-md bg-destructive/10 border border-destructive/20 text-destructive text-[13px] font-bold flex items-center gap-3"
                >
                  <div className="w-1.5 h-1.5 bg-destructive rounded-full animate-pulse" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {verificationResent && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 p-4 rounded-radius-md bg-success/10 border border-success/20 text-success text-[13px] font-bold flex items-center gap-3"
                >
                  <div className="w-1.5 h-1.5 bg-success rounded-full animate-pulse" />
                  Verification link sent again. Check your inbox before trying to sign in.
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-6">
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                icon={Mail}
                placeholder="name@company.com"
              />

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-bold text-foreground ml-1">Password</label>
                  <Link to="/forgot-password" size="sm" className="text-[13px] font-bold text-primary hover:underline">
                    Forgot Password?
                  </Link>
                </div>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  icon={Lock}
                  placeholder="••••••••"
                />
              </div>

              <div className="flex items-center gap-2 px-1">
                <input type="checkbox" id="remember" className="w-4 h-4 rounded border-border text-primary focus:ring-primary/20 cursor-pointer" />
                <label htmlFor="remember" className="text-[13px] font-bold text-muted-foreground cursor-pointer select-none">Remember this session</label>
              </div>

              <Button
                type="submit"
                loading={loading}
                size="xl"
                icon={ArrowRight}
                iconPosition="right"
                className="w-full h-14 shadow-2xl shadow-primary/30 mt-4"
              >
                Continue to Platform
              </Button>

              {error.toLowerCase().includes('email not verified') && (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  loading={resendLoading}
                  onClick={handleResendVerification}
                >
                  Resend Verification Email
                </Button>
              )}
            </form>

            <div className="mt-12 pt-8 border-t border-border">
              <p className="text-center text-muted-foreground text-[13px] font-bold">
                New to the system?{' '}
                <Link to="/customer/register" className="text-primary hover:underline ml-1">
                  Create a new account
                </Link>
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* RIGHT PANEL: Illustration (50%) */}
      <div className="hidden lg:flex w-1/2 relative bg-slate-950 overflow-hidden">
        {/* Background Image */}
        <img 
          src="/automotive_auth_illustration_1778864056906.png"
          alt="Auth Illustration" 
          className="absolute inset-0 w-full h-full object-cover opacity-60 scale-110"
        />
        
        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 to-transparent" />

        <div className="relative z-10 flex flex-col justify-end p-20 w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="max-w-lg"
          >
            <div className="w-16 h-1.5 bg-primary rounded-full mb-8" />
            <h2 className="text-5xl font-bold text-white leading-tight mb-6">
              Precision Performance <br/> Management.
            </h2>
            <p className="text-xl text-white/60 font-medium leading-relaxed">
              Experience the power of high-fidelity inventory tracking and automotive operations.
            </p>
            
            <div className="flex items-center gap-8 mt-12 opacity-40">
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-white">99.9%</span>
                <span className="text-[10px] font-bold text-white uppercase tracking-widest">Uptime</span>
              </div>
              <div className="w-[1px] h-10 bg-white/20" />
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-white">256-bit</span>
                <span className="text-[10px] font-bold text-white uppercase tracking-widest">Encrypted</span>
              </div>
            </div>
          </motion.div>
        </div>
        
        {/* Accent Glow */}
        <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-primary/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
      </div>
    </div>
  );
};

export default Login;

