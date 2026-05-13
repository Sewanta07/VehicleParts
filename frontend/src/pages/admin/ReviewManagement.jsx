import React, { useEffect, useState } from 'react';
import { Star, Eye, EyeOff, Trash2 } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { getReviews, toggleReviewVisibility, deleteReview } from '../../services/api';
import Badge from '../../components/ui/Badge';

export default function ReviewManagement() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [delId, setDelId] = useState(null);

  const load = async () => {
    try { setLoading(true); const r = await getReviews(); setReviews(r.data || []); }
    catch { setReviews([]); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleToggle = async (id) => { try { await toggleReviewVisibility(id); load(); } catch { alert('Failed'); } };
  const handleDel = async () => { try { await deleteReview(delId); setDelId(null); load(); } catch { alert('Failed'); } };

  const stars = (n) => <div className="flex gap-0.5">{[1,2,3,4,5].map(s => <Star key={s} className={`w-4 h-4 ${s<=n?'text-yellow-400 fill-yellow-400':'text-text-dim'}`}/>)}</div>;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div><h1 className="text-3xl font-display font-bold text-white tracking-tight">Reviews</h1>
        <p className="text-text-muted mt-1">Moderate customer reviews and ratings</p></div>
        <div className="bg-surface rounded-2xl border border-border overflow-hidden">
          {loading ? <div className="p-12 text-center text-text-muted">Loading...</div>
          : reviews.length === 0 ? <div className="p-12 text-center"><Star className="w-12 h-12 text-text-dim mx-auto mb-3"/><p className="text-white font-bold">No reviews yet</p></div>
          : <div className="divide-y divide-border/50">{reviews.map(r => (
            <div key={r.id} className={`p-6 flex flex-col sm:flex-row gap-4 ${!r.isVisible?'opacity-50':''}`}>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2"><span className="text-sm font-bold text-white">{r.customerName}</span>{stars(r.rating)}
                  <Badge variant={r.isVisible?'success':'danger'}>{r.isVisible?'Visible':'Hidden'}</Badge></div>
                <p className="text-sm text-text-muted">{r.comment}</p>
                <p className="text-xs text-text-dim mt-2">{new Date(r.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex items-start gap-2 shrink-0">
                <button onClick={()=>handleToggle(r.id)} className={`p-2 rounded-lg ${r.isVisible?'bg-warning/10 text-warning':'bg-success/10 text-success'}`}>
                  {r.isVisible?<EyeOff className="w-4 h-4"/>:<Eye className="w-4 h-4"/>}</button>
                <button onClick={()=>setDelId(r.id)} className="p-2 rounded-lg bg-danger/10 text-danger"><Trash2 className="w-4 h-4"/></button>
              </div>
            </div>))}</div>}
        </div>
      </div>
      {delId && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
        <div className="bg-surface border border-border rounded-2xl p-6 w-full max-w-sm shadow-modal text-center">
          <Trash2 className="w-10 h-10 text-danger mx-auto mb-4"/>
          <h3 className="text-lg font-bold text-white mb-2">Delete Review?</h3>
          <p className="text-sm text-text-muted mb-6">This cannot be undone.</p>
          <div className="flex justify-center gap-3">
            <button onClick={()=>setDelId(null)} className="vps-button-secondary">Cancel</button>
            <button onClick={handleDel} className="vps-button-primary bg-danger">Delete</button>
          </div>
        </div>
      </div>}
    </AdminLayout>
  );
}
