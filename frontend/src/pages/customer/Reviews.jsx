import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Star, MessageSquare, Send, Clock, User, 
  CheckCircle2, AlertCircle, ChevronRight, 
  ThumbsUp, Award, Filter, Search
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import CustomerLayout from '../../components/CustomerLayout';
import { createReview, getReviews } from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import AvatarCircle from '../../components/ui/AvatarCircle';

const Reviews = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({ rating: 5, comment: '' });
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ message: '', type: '' });
  const [hoverRating, setHoverRating] = useState(0);

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await getReviews();
      setReviews(res.data || []);
    } catch (e) {
      setFeedback({ message: 'Error: ' + (e.response?.data?.message || e.message), type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadReviews(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ message: '', type: '' });
    try {
      await createReview({
        rating: form.rating,
        comment: form.comment.trim()
      });
      setFeedback({ message: 'Your review has been posted. Thank you for the feedback.', type: 'success' });
      setForm({ rating: 5, comment: '' });
      await loadReviews();
    } catch (e) { 
      setFeedback({ message: 'Post failed: ' + (e.response?.data?.message || e.message), type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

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
              n <= (hoverRating || form.rating || rating) ? 'text-primary' : 'text-muted-foreground/30'
            }`}
          >
            <Star size={interactive ? 28 : 14} fill={n <= (hoverRating || form.rating || rating) ? 'currentColor' : 'none'} />
          </motion.button>
        ))}
      </div>
    );
  };

  return (
    <CustomerLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Customer Reviews</h1>
          <p className="text-muted-foreground mt-1">Share your feedback and see what others are saying.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Form */}
          <div className="lg:col-span-4">
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm sticky top-24">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-foreground">Write a Review</h3>
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">We value your feedback</p>
              </div>

              <AnimatePresence>
                {feedback.message && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`mb-6 p-4 rounded-xl flex items-start gap-3 text-sm font-bold ${feedback.type === 'success' ? 'bg-success/10 text-success border border-success/20' : 'bg-danger/10 text-danger border border-danger/20'}`}
                  >
                    {feedback.type === 'success' ? <CheckCircle2 size={18} className="shrink-0 mt-0.5" /> : <AlertCircle size={18} className="shrink-0 mt-0.5" />}
                    <span className="flex-1 leading-snug">{feedback.message}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={submit} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 text-center">Rating</label>
                  <div className="p-4 bg-muted rounded-xl border border-border flex justify-center">
                    {renderStars(form.rating, true)}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Your Review</label>
                  <div className="relative">
                    <MessageSquare className="absolute left-3 top-3 text-muted-foreground" size={16} />
                    <textarea
                      placeholder="Describe your experience with our service and parts..."
                      value={form.comment}
                      onChange={(e) => setForm({ ...form, comment: e.target.value })}
                      required
                      className="w-full bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary rounded-md pl-10 min-h-[160px] py-2.5 resize-none"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button 
                    type="submit" 
                    disabled={submitting}
                    className="btn-primary w-full justify-center flex items-center gap-2"
                  >
                    {submitting ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <><Send size={16} /> Post Review</>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Column: Review Feed */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-muted-foreground">
                    <Award size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground">All Reviews</h3>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Community feedback</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button className="btn-secondary h-[36px] px-3 flex items-center gap-2 text-xs">
                    <Filter size={14} /> Recent
                  </button>
                  <Badge variant="secondary">{reviews.length} Feedbacks</Badge>
                </div>
              </div>

              <div className="space-y-6">
                {loading ? (
                  <div className="py-24 flex justify-center">
                    <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="py-16 text-center bg-muted rounded-xl border border-dashed border-border">
                    <div className="w-16 h-16 bg-card border border-border rounded-2xl flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                      <MessageSquare size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-foreground mb-1">No reviews yet</h3>
                    <p className="text-sm text-muted-foreground">Be the first to write a review.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 max-h-[700px] overflow-y-auto pr-2">
                    <AnimatePresence mode="popLayout">
                      {reviews.map((r, idx) => (
                        <motion.div
                          key={r.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ delay: Math.min(idx * 0.05, 0.3) }}
                        >
                          <div className="p-5 bg-muted rounded-xl border border-border hover:border-primary/30 transition-colors group">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <AvatarCircle name={r.customerName || 'U'} size="md" className="bg-card text-foreground border border-border" />
                                <div>
                                  <h4 className="text-sm font-bold text-foreground leading-tight">{r.customerName || 'Anonymous User'}</h4>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    {renderStars(r.rating)}
                                    <span className="text-[10px] font-bold text-primary">{r.rating}.0</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                <Clock size={12} />
                                {new Date(r.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                              </div>
                            </div>
                            
                            <p className="text-sm text-muted-foreground leading-relaxed mb-4 italic">
                              "{r.comment}"
                            </p>
                            
                            <div className="flex items-center justify-between pt-4 border-t border-border">
                              <div className="flex gap-4">
                                <button className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest">
                                  <ThumbsUp size={14} /> Helpful
                                </button>
                                <button className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest">
                                  <MessageSquare size={14} /> Reply
                                </button>
                              </div>
                              <Badge variant="secondary" className="font-mono text-[9px]">Verified</Badge>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default Reviews;
