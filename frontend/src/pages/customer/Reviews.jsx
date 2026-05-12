import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Star, 
  MessageSquare, 
  Send, 
  Clock, 
  User, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight,
  ThumbsUp,
  Award,
  Filter,
  Search
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Layout from '../../components/Layout'
import { createReview, getReviews } from '../../services/api'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'

const Reviews = () => {
  const { user } = useAuth()
  const [reviews, setReviews] = useState([])
  const [form, setForm] = useState({ rating: 5, comment: '' })
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState({ message: '', type: '' })
  const [hoverRating, setHoverRating] = useState(0)

  const loadReviews = async () => {
    setLoading(true)
    try {
      const res = await getReviews()
      setReviews(res.data || [])
    } catch (e) {
      setFeedback({ message: 'Error: ' + (e.response?.data?.message || e.message), type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadReviews() }, [])

  const submit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setFeedback({ message: '', type: '' })
    try {
      await createReview({
        rating: form.rating,
        comment: form.comment.trim()
      })
      setFeedback({ message: 'Your review has been posted. Thank you for the feedback.', type: 'success' })
      setForm({ rating: 5, comment: '' })
      await loadReviews()
    } catch (e) { 
      setFeedback({ message: 'Post failed: ' + (e.response?.data?.message || e.message), type: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  const renderStars = (rating, interactive = false) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <motion.button
            key={n}
            type={interactive ? 'button' : 'span'}
            whileHover={interactive ? { scale: 1.2 } : {}}
            whileTap={interactive ? { scale: 0.9 } : {}}
            onClick={interactive ? () => setForm({ ...form, rating: n }) : undefined}
            onMouseEnter={interactive ? () => setHoverRating(n) : undefined}
            onMouseLeave={interactive ? () => setHoverRating(0) : undefined}
            className={`${interactive ? 'cursor-pointer p-1' : ''} transition-colors ${
              n <= (hoverRating || form.rating || rating) ? 'text-orange-500' : 'text-slate-200 dark:text-slate-800'
            }`}
          >
            <Star size={interactive ? 28 : 14} fill={n <= (hoverRating || form.rating || rating) ? 'currentColor' : 'none'} />
          </motion.button>
        ))}
      </div>
    )
  }

  return (
    <Layout 
      title="Customer Reviews" 
      subtitle="Share your feedback and see what others are saying."
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Form & Stats */}
        <div className="lg:col-span-5 space-y-8">
          <Card 
            title="Write a Review" 
            subtitle="We value your feedback"
            className="border-none shadow-2xl sticky top-8"
          >
            <div className="mt-8 space-y-8">
              {feedback.message && (
                <div className={`p-4 rounded-2xl flex items-center gap-3 text-sm font-bold shadow-sm ${feedback.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'}`}>
                  {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                  <span className="flex-1 leading-snug">{feedback.message}</span>
                </div>
              )}

              <form onSubmit={submit} className="space-y-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Rating</label>
                  <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex justify-center">
                    {renderStars(form.rating, true)}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Your Review</label>
                  <div className="relative">
                    <MessageSquare className="absolute left-4 top-4 text-slate-400" size={18} />
                    <textarea
                      placeholder="Describe your experience with our service and parts..."
                      value={form.comment}
                      onChange={(e) => setForm({ ...form, comment: e.target.value })}
                      required
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all min-h-[160px] resize-none"
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full py-4 shadow-xl shadow-orange-500/20" 
                  loading={submitting}
                  icon={Send}
                >
                  Post Review
                </Button>
              </form>
            </div>
          </Card>
        </div>

        {/* Right Column: Review Feed */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 px-2">
            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-3">
              <Award className="text-orange-500" />
              All Reviews
            </h3>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" icon={Filter}>Recent</Button>
              <Badge variant="secondary">{reviews.length} Feedbacks</Badge>
            </div>
          </div>

          <div className="space-y-6">
            {loading ? (
              <div className="py-24 text-center">
                <div className="w-12 h-12 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin mx-auto" />
              </div>
            ) : reviews.length === 0 ? (
              <Card className="py-24 border-none shadow-xl text-center bg-slate-50/50 dark:bg-slate-900/50">
                <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl shadow-lg flex items-center justify-center mx-auto mb-6 text-slate-300">
                  <MessageSquare size={24} />
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">No reviews yet</h3>
                <p className="text-sm text-slate-400 font-medium">Be the first to write a review.</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                <AnimatePresence mode="popLayout">
                  {reviews.map((r, idx) => (
                    <motion.div
                      key={r.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <Card className="p-0 overflow-hidden border-none shadow-xl group hover:shadow-2xl hover:shadow-orange-500/5 transition-all">
                        <div className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center font-black shadow-inner">
                                {(r.customerName || 'U')[0].toUpperCase()}
                              </div>
                              <div>
                                <h4 className="text-sm font-black text-slate-900 dark:text-white leading-tight">{r.customerName || 'Anonymous User'}</h4>
                                <div className="flex items-center gap-2 mt-0.5">
                                  {renderStars(r.rating)}
                                  <span className="text-[10px] font-black text-orange-500">{r.rating}.0</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                              <Clock size={12} />
                              {new Date(r.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                          
                          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6 italic">
                            "{r.comment}"
                          </p>
                          
                          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                            <div className="flex gap-4">
                              <button className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 hover:text-orange-500 transition-colors uppercase tracking-widest">
                                <ThumbsUp size={12} />
                                Helpful
                              </button>
                              <button className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 hover:text-orange-500 transition-colors uppercase tracking-widest">
                                <MessageSquare size={12} />
                                Reply
                              </button>
                            </div>
                            <Badge variant="secondary" size="sm" className="bg-slate-50 dark:bg-slate-800 text-[9px]">Verified Purchase</Badge>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default Reviews

