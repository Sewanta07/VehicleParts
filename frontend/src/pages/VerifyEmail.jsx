import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShieldCheck, CheckCircle2, AlertCircle, ArrowRight, Mail } from 'lucide-react'
import Button from '../components/ui/Button'

export default function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const [status, setStatus] = useState('verifying') // verifying, success, error
  const email = searchParams.get('email') || 'your email'

  useEffect(() => {
    // Mock verification logic
    const timer = setTimeout(() => {
      setStatus('success')
    }, 2000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 font-['Inter']">
      <div className="max-w-md w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl shadow-slate-200 dark:shadow-none border border-slate-100 dark:border-slate-800 text-center"
        >
          {status === 'verifying' && (
            <div className="space-y-6">
              <div className="w-20 h-20 rounded-full bg-orange-500/10 text-orange-500 flex items-center justify-center mx-auto animate-pulse">
                <ShieldCheck size={40} />
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Verifying your email...</h2>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Please wait while we secure your account credentials.
              </p>
              <div className="flex justify-center gap-1.5">
                {[1, 2, 3].map(i => (
                  <motion.div 
                    key={i}
                    animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
                    transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                    className="w-2 h-2 bg-orange-500 rounded-full"
                  />
                ))}
              </div>
            </div>
          )}

          {status === 'success' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              <div className="w-20 h-20 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/10">
                <CheckCircle2 size={40} />
              </div>
              <div>
                <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-2">Email Verified!</h2>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                  Great news! Your account is now fully verified. You can now access all features of the <span className="text-slate-900 dark:text-white font-bold">VehicleParts</span> system.
                </p>
              </div>
              <Link to="/login" className="block">
                <Button 
                  className="w-full py-4 text-sm font-black uppercase tracking-widest shadow-xl shadow-orange-500/20" 
                  icon={ArrowRight}
                  iconPosition="right"
                >
                  Continue to Login
                </Button>
              </Link>
            </motion.div>
          )}

          {status === 'error' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              <div className="w-20 h-20 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
                <AlertCircle size={40} />
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Verification Failed</h2>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                This verification link is invalid or has expired. 
              </p>
              <Button variant="outline" className="w-full" icon={Mail}>
                Resend Link
              </Button>
            </motion.div>
          )}

          <div className="mt-10 pt-8 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">VehicleParts Identity Service</p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
