import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/login', { email: email.trim(), password });
      const { token, role, fullName } = res.data;
      login(token, role, fullName);
      if (role === 'Admin') navigate('/admin/dashboard');
      else if (role === 'Staff') navigate('/staff/dashboard');
      else navigate('/customer/dashboard');
    } catch (err) {
      setError(err?.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-bg">
      {/* LEFT PANEL: Form (55%) */}
      <div className="w-full lg:w-[55%] flex flex-col justify-center px-8 sm:px-16 lg:px-24 xl:px-32 relative z-10 bg-surface">
        <div className="w-full max-w-md mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-8">
              <div className="w-12 h-12 bg-brand rounded-xl flex items-center justify-center mb-6 shadow-glow">
                <Settings className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-[48px] font-display font-bold text-white leading-tight">Welcome Back</h1>
              <p className="text-text-muted mt-2">Sign in to continue</p>
            </div>

            {error && (
              <div className="mb-6 p-4 rounded-md bg-danger/10 border border-danger/20 text-danger text-sm font-semibold flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-danger" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="w-5 h-5 text-text-muted" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="Email Address"
                    className="vps-input w-full pl-11"
                  />
                </div>
              </div>

              <div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="w-5 h-5 text-text-muted" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Password"
                    className="vps-input w-full pl-11 pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-text-muted hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="vps-button-primary w-full h-12 text-base mt-2 flex justify-center items-center"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  'Login'
                )}
              </button>
            </form>

            <p className="mt-8 text-center text-text-muted text-sm">
              Don't have an account?{' '}
              <Link to="/register" className="text-brand font-semibold hover:text-brand-light">
                Register
              </Link>
            </p>
          </motion.div>
        </div>
      </div>

      {/* RIGHT PANEL: Brand (45%) */}
      <div className="hidden lg:flex w-[45%] flex-col items-center justify-center relative overflow-hidden bg-gradient-to-br from-[#0d0d0f] to-[#1a1a24] border-l border-border">
        {/* Decorative stripe */}
        <div className="absolute inset-0 z-0 opacity-10">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="diagonal-stripe" width="40" height="40" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="0" y2="40" stroke="var(--brand)" strokeWidth="10" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#diagonal-stripe)" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col items-center text-center px-12">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
            className="mb-8 text-brand opacity-90 drop-shadow-[0_0_30px_rgba(249,115,22,0.3)]"
          >
            <Settings size={200} strokeWidth={1} />
          </motion.div>

          <h2 className="text-[64px] font-display font-bold text-white leading-none">AUTOPARTS</h2>
          <p className="text-[14px] font-bold text-brand tracking-[0.2em] uppercase mt-1 mb-12">PRO SYSTEM</p>

          <div className="flex flex-wrap justify-center gap-3">
            {[
              { icon: '🔧', text: 'Inventory Management' },
              { icon: '📊', text: 'Financial Analytics' },
              { icon: '👤', text: 'Customer Portal' }
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-2 bg-surface-2/80 backdrop-blur border border-border px-4 py-2 rounded-full shadow-sm">
                <span>{feature.icon}</span>
                <span className="text-sm font-semibold text-text">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
