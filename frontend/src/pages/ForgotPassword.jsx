import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, ArrowLeft, Send, CheckCircle2, AlertCircle } from 'lucide-react'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { requestPasswordReset } from '../services/api'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await requestPasswordReset({ email })
      setSubmitted(true)
    } catch (err) {
      setError(err?.response?.data?.message || 'The recovery transmission failed. Please re-initiate.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Accents */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10" />

      <div className="max-w-md w-full relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-radius-lg p-10 shadow-elevated"
        >
          <AnimatePresence mode="wait">
            {!submitted ? (
              <motion.div
                key="form"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4 }}
              >
                <div className="mb-10 text-center">
                  <div className="w-16 h-16 rounded-radius-md bg-primary/10 text-primary flex items-center justify-center mb-6 mx-auto shadow-2xl shadow-primary/10 border border-primary/20">
                    <Mail size={28} />
                  </div>
                  <h2 className="text-3xl font-bold tracking-tight mb-3">Recover Protocol</h2>
                  <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                    Identity authentication failed? Enter your communications email to initiate a security reset.
                  </p>
                </div>

                {error && (
                  <div className="mb-6 p-4 rounded-radius-md bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-3 text-[13px] font-bold">
                    <AlertCircle size={18} />
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  <Input
                    label="Communications Email"
                    type="email"
                    placeholder="name@ecosystem.com"
                    icon={Mail}
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />

                  <Button 
                    type="submit" 
                    size="xl"
                    className="w-full shadow-2xl shadow-primary/20" 
                    loading={loading}
                  >
                    Send Recovery Link <Send size={16} className="ml-2" />
                  </Button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center"
              >
                <div className="w-20 h-20 rounded-full bg-success/10 text-success flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-success/10 border border-success/20">
                  <CheckCircle2 size={40} />
                </div>
                <h2 className="text-3xl font-bold tracking-tight mb-4">Transmission Sent</h2>
                <p className="text-sm font-medium text-muted-foreground mb-10 leading-relaxed">
                  A security reset protocol has been dispatched to <span className="text-foreground font-bold">{email}</span>. 
                  Synchronize your inbox to finalize the process.
                </p>
                <Button 
                  variant="outline" 
                  size="lg"
                  className="w-full"
                  onClick={() => setSubmitted(false)}
                >
                  Didn't receive? Re-initiate Transmission
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-12 pt-8 border-t border-border text-center">
            <Link 
              to="/login" 
              className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-primary transition-all group"
            >
              <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
              Return to Terminal Login
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

