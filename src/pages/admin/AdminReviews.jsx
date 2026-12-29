
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Star, Search, Eye, X, Trash2, MessageSquare,
  Send, RefreshCw, AlertCircle, CheckCircle, Clock,
} from "lucide-react";
import {
  getAllAdminReviews,
  saveAdminReviewReply,
  deleteProductReview,
} from "../../services/reviewService";

const formatDate = (date) => date
  ? new Date(date).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })
  : "Date unavailable";

function Stars({ rating }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} size={14} className={star <= Number(rating) ? "fill-luxury-gold text-luxury-gold" : "text-luxury-muted/30"} />
      ))}
    </div>
  );
}

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedReview, setSelectedReview] = useState(null);
  const [reply, setReply] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => setToast({ type, message });

  const loadReviews = async () => {
    try {
      setLoading(true);
      setReviews(await getAllAdminReviews());
    } catch (error) {
      showToast("error", error.message || "Could not load reviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadReviews(); }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const filteredReviews = useMemo(() => {
    let result = [...reviews];

    if (filter === "replied") result = result.filter((item) => item.adminReplies?.length);
    if (filter === "unreplied") result = result.filter((item) => !item.adminReplies?.length);

    const term = search.trim().toLowerCase();
    if (term) {
      result = result.filter((item) =>
        [item.productName, item.customerName, item.comment]
          .some((value) => String(value || "").toLowerCase().includes(term))
      );
    }

    return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [reviews, search, filter]);

  const openReview = (review) => {
    setSelectedReview(review);
    setReply("");
    setConfirmDelete(false);
  };

  const handleReply = async (event) => {
    event.preventDefault();
    if (!selectedReview || !reply.trim() || saving) return;

    try {
      setSaving(true);
      await saveAdminReviewReply({ reviewId: selectedReview.id, reply });
      setReply("");
      showToast("success", "Admin reply added successfully.");
      await loadReviews();

      const refreshed = await getAllAdminReviews();
      const updated = refreshed.find((item) => item.id === selectedReview.id);
      setReviews(refreshed);
      if (updated) setSelectedReview(updated);
    } catch (error) {
      showToast("error", error.message || "Could not add reply.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedReview || deleting) return;

    try {
      setDeleting(true);
      await deleteProductReview(selectedReview.id);
      setReviews((current) => current.filter((item) => item.id !== selectedReview.id));
      setSelectedReview(null);
      setConfirmDelete(false);
      showToast("success", "Review deleted successfully.");
    } catch (error) {
      showToast("error", error.message || "Could not delete review.");
    } finally {
      setDeleting(false);
    }
  };

  const repliedCount = reviews.filter((item) => item.adminReplies?.length).length;
  const unrepliedCount = reviews.length - repliedCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] uppercase tracking-[3px] text-luxury-gold">Customer Feedback</p>
          <h1 className="mt-2 font-serif text-3xl">Product Reviews</h1>
          <p className="mt-2 text-sm text-luxury-muted">Manage customer ratings, comments and multiple replies.</p>
        </div>
        <button type="button" onClick={loadReviews} disabled={loading}
          className="flex items-center justify-center gap-2 border border-luxury-gold/30 px-4 py-3 text-xs text-luxury-gold hover:bg-luxury-gold/10 disabled:opacity-50">
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="border border-luxury-gold/20 bg-luxury-card p-4">
          <p className="text-xs text-luxury-muted">Total Reviews</p><p className="mt-2 text-2xl font-semibold">{reviews.length}</p>
        </div>
        <div className="border border-luxury-gold/20 bg-luxury-card p-4">
          <p className="text-xs text-luxury-muted">Replied</p><p className="mt-2 text-2xl font-semibold text-luxury-gold">{repliedCount}</p>
        </div>
        <div className="border border-luxury-gold/20 bg-luxury-card p-4">
          <p className="text-xs text-luxury-muted">Awaiting Reply</p><p className="mt-2 text-2xl font-semibold">{unrepliedCount}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-muted" />
          <input value={search} onChange={(event) => setSearch(event.target.value)}
            placeholder="Search product, customer or comment..."
            className="w-full border border-luxury-gold/20 bg-luxury-card py-3 pl-10 pr-4 text-sm text-luxury-cream outline-none focus:border-luxury-gold/60" />
        </div>
        <select value={filter} onChange={(event) => setFilter(event.target.value)}
          className="border border-luxury-gold/20 bg-luxury-card px-4 py-3 text-sm text-luxury-cream outline-none">
          <option value="all">All Reviews</option>
          <option value="unreplied">Awaiting Reply</option>
          <option value="replied">Replied</option>
        </select>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-luxury-muted">Loading reviews...</div>
      ) : filteredReviews.length ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filteredReviews.map((review) => (
            <div key={review.id} className="flex min-w-0 flex-col border border-luxury-gold/20 bg-luxury-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{review.productName}</p>
                  <p className="mt-1 text-xs text-luxury-muted">{review.customerName}</p>
                </div>
                <span className="shrink-0 border border-luxury-gold/30 px-2 py-1 text-[9px] text-luxury-gold">
                  {review.adminReplies?.length ? `${review.adminReplies.length} repl${review.adminReplies.length === 1 ? "y" : "ies"}` : "Awaiting reply"}
                </span>
              </div>
              <div className="mt-3"><Stars rating={review.rating} /></div>
              <p className="mt-3 line-clamp-3 text-xs leading-6 text-luxury-muted">{review.comment}</p>
              <div className="mt-auto flex items-center justify-between gap-3 border-t border-luxury-gold/10 pt-3">
                <span className="text-[10px] text-luxury-muted">{formatDate(review.createdAt)}</span>
                <button type="button" onClick={() => openReview(review)}
                  className="flex items-center gap-2 border border-luxury-gold/30 px-3 py-2 text-xs text-luxury-gold hover:bg-luxury-gold/10">
                  <Eye size={14} /> View
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="border border-luxury-gold/20 bg-luxury-card px-5 py-16 text-center">
          <MessageSquare size={30} className="mx-auto text-luxury-muted" />
          <p className="mt-3 text-sm">No reviews found.</p>
        </div>
      )}

      <AnimatePresence>
        {selectedReview && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
            onClick={() => setSelectedReview(null)}>
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 15 }}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-luxury-gold/20 bg-luxury-surface">
              <div className="flex items-center justify-between border-b border-luxury-gold/20 p-5">
                <div>
                  <p className="text-[10px] uppercase tracking-[2px] text-luxury-gold">Review Details</p>
                  <h2 className="mt-1 font-serif text-xl">Customer Review</h2>
                </div>
                <button type="button" onClick={() => setSelectedReview(null)} aria-label="Close"><X size={20} /></button>
              </div>

              <div className="space-y-5 p-5">
                <div><p className="text-xs text-luxury-muted">Product</p><p className="mt-1 text-sm">{selectedReview.productName}</p></div>
                <div><p className="text-xs text-luxury-muted">Customer</p><p className="mt-1 text-sm">{selectedReview.customerName}</p></div>
                <div><p className="text-xs text-luxury-muted">Rating</p><div className="mt-2"><Stars rating={selectedReview.rating} /></div></div>
                <div>
                  <p className="text-xs text-luxury-muted">Customer Comment</p>
                  <p className="mt-2 whitespace-pre-wrap border border-luxury-gold/10 bg-luxury-card p-4 text-sm leading-7">{selectedReview.comment}</p>
                </div>

                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-luxury-gold">
                    Reply history ({selectedReview.adminReplies?.length || 0})
                  </p>
                  {selectedReview.adminReplies?.length ? (
                    <div className="space-y-3">
                      {selectedReview.adminReplies.map((item) => (
                        <div key={item.id} className="border-l-2 border-luxury-gold bg-luxury-card p-3">
                          <p className="whitespace-pre-wrap text-sm leading-6">{item.reply}</p>
                          <p className="mt-2 flex items-center gap-1 text-[10px] text-luxury-muted"><Clock size={11} /> {formatDate(item.createdAt)}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-luxury-muted">No replies have been sent yet.</p>
                  )}
                </div>

                <form onSubmit={handleReply} className="space-y-3">
                  <label className="block text-xs text-luxury-muted">Add another reply</label>
                  <textarea rows={4} value={reply} onChange={(event) => setReply(event.target.value)}
                    maxLength={1000} placeholder="Write a response to this customer..."
                    className="w-full resize-y border border-luxury-gold/20 bg-luxury-card p-3 text-sm text-luxury-cream outline-none focus:border-luxury-gold/60" />
                  <button type="submit" disabled={saving || reply.trim().length < 2}
                    className="flex w-full items-center justify-center gap-2 bg-luxury-gold px-4 py-3 text-sm font-semibold text-luxury-bg disabled:opacity-50">
                    <Send size={15} /> {saving ? "Sending..." : "Send Reply"}
                  </button>
                </form>

                {confirmDelete ? (
                  <div className="border border-red-500/30 bg-red-500/5 p-4">
                    <p className="text-sm text-red-300">Permanently delete this review and all its replies?</p>
                    <div className="mt-3 flex gap-2">
                      <button type="button" onClick={handleDelete} disabled={deleting}
                        className="flex-1 bg-red-500 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">
                        {deleting ? "Deleting..." : "Yes, delete"}
                      </button>
                      <button type="button" onClick={() => setConfirmDelete(false)}
                        className="flex-1 border border-luxury-border px-3 py-2 text-xs">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirmDelete(true)}
                    className="flex w-full items-center justify-center gap-2 border border-red-500/30 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10">
                    <Trash2 size={15} /> Delete Review
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
            className={`fixed right-4 top-4 z-[200] flex max-w-sm items-center gap-3 border bg-luxury-surface p-4 shadow-xl ${toast.type === "success" ? "border-luxury-gold/30" : "border-red-500/40"}`}>
            {toast.type === "success" ? <CheckCircle size={18} className="text-luxury-gold" /> : <AlertCircle size={18} className="text-red-400" />}
            <p className="flex-1 text-xs">{toast.message}</p>
            <button type="button" onClick={() => setToast(null)} aria-label="Close"><X size={15} /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
