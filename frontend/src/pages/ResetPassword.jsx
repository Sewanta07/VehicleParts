import { useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { KeyRound, ArrowLeft, CheckCircle2, AlertCircle, Lock } from 'lucide-react'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { resetPassword } from '../services/api'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token') || ''
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    setError('')
    try {
      await resetPassword({ token, newPassword: password })
      setDone(true)
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to reset password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10" />

      <div className="max-w-md w-full relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-radius-lg p-10 shadow-elevated">
          {!done ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-radius-md bg-primary/10 text-primary flex items-center justify-center mb-6 mx-auto shadow-2xl shadow-primary/10 border border-primary/20">
                  <KeyRound size={28} />
                </div>
                <h2 className="text-3xl font-bold tracking-tight mb-3">Reset Password</h2>
                <p className="text-sm font-medium text-muted-foreground leading-relaxed">Create a new secure password for your account.</p>
              </div>

              {error && (
                <div className="p-4 rounded-radius-md bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-3 text-[13px] font-bold">
                  <AlertCircle size={18} />
                  {error}
                </div>
              )}

              <Input label="New Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required icon={Lock} />
              <Input label="Confirm Password" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required icon={Lock} />
              <Button type="submit" size="xl" className="w-full shadow-2xl shadow-primary/20" loading={loading}>Update Password</Button>
            </form>
          ) : (
            <div className="text-center space-y-8 py-4">
              <div className="w-20 h-20 rounded-full bg-success/10 text-success flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-success/10 border border-success/20">
                <CheckCircle2 size={40} />
              </div>
              <div>
                <h2 className="text-3xl font-bold tracking-tight mb-4">Password Updated</h2>
                <p className="text-sm font-medium text-muted-foreground leading-relaxed">Your password has been updated successfully.</p>
              </div>
              <Button size="lg" className="w-full" onClick={() => navigate('/login')}>Return to Login</Button>
            </div>
          )}

          <div className="mt-12 pt-8 border-t border-border text-center">
            <Link to="/login" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-primary transition-all group">
              <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
              Return to Terminal Login
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  )
}