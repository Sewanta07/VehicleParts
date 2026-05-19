import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShieldCheck, CheckCircle2, AlertCircle, ArrowRight, Mail, Loader2 } from 'lucide-react'
import Button from '../components/ui/Button'
import { verifyEmail } from '../services/api'

export default function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const [status, setStatus] = useState('verifying') // verifying, success, error
  const email = searchParams.get('email') || 'your email'

  useEffect(() => {
    const token = searchParams.get('token')
    if (!token) {
      setStatus('error')
      return
    }

    const runVerification = async () => {
      try {
        await verifyEmail(token)
        setStatus('success')
      } catch {
        setStatus('error')
      }
    }

    runVerification()
  }, [searchParams])

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Accents */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10" />

      <div className="max-w-md w-full relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-radius-lg p-10 shadow-elevated text-center"
        >
          {status === 'verifying' && (
            <div className="space-y-8 py-4">
              <div className="relative mx-auto w-20 h-20">
                <div className="absolute inset-0 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center text-primary">
                  <ShieldCheck size={36} />
                </div>
              </div>
              <div>
                <h2 className="text-3xl font-bold tracking-tight mb-3">Identity Validation</h2>
                <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                  Securing your account credentials and validating your communications channel.
                </p>
              </div>
              <div className="flex justify-center gap-2">
                {[1, 2, 3].map(i => (
                  <motion.div 
                    key={i}
                    animate={{ scale: [1, 1.3, 1], opacity: [0.4, 1, 0.4] }}
                    transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }}
                    className="w-1.5 h-1.5 bg-primary rounded-full shadow-[0_0_8px_rgba(255,90,31,0.5)]"
                  />
                ))}
              </div>
            </div>
          )}

          {status === 'success' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-10"
            >
              <div className="w-20 h-20 rounded-full bg-success/10 text-success flex items-center justify-center mx-auto shadow-2xl shadow-success/10 border border-success/20">
                <CheckCircle2 size={40} />
              </div>
              <div>
                <h2 className="text-3xl font-bold tracking-tight mb-3">Access Granted</h2>
                <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                  The <span className="text-foreground font-bold">VehicleParts</span> identity service has successfully validated your account. Your clearance is now active.
                </p>
              </div>
              <Link to="/login" className="block">
                <Button 
                  size="xl"
                  className="w-full shadow-2xl shadow-primary/20" 
                >
                  Enter the Terminal <ArrowRight size={18} className="ml-2" />
                </Button>
              </Link>
            </motion.div>
          )}

          {status === 'error' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              <div className="w-20 h-20 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mx-auto border border-destructive/20">
                <AlertCircle size={40} />
              </div>
              <div>
                <h2 className="text-3xl font-bold tracking-tight mb-3">Validation Error</h2>
                <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                  This validation token is no longer operative or has expired due to security protocols. 
                </p>
              </div>
              <Button variant="outline" size="lg" className="w-full">
                <Mail size={18} className="mr-2" /> Request New Token
              </Button>
            </motion.div>
          )}

          <div className="mt-12 pt-8 border-t border-border">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em]">Identity Hub Protocol v4.0</p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

