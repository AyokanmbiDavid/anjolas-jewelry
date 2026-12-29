
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star, ArrowLeft, CheckCircle, AlertCircle, X,
  MessageSquare, Edit3, Send,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import {
  getMyReviewDashboard,
  submitProductReview,
  updateProductReview,
} from "../../services/reviewService";

const StarPicker = ({ value, onChange, disabled = false }) => (
  <div className="flex items-center gap-2">
    {[1, 2, 3, 4, 5].map((star) => (
      <button
        key={star}
        type="button"
        disabled={disabled}
        onClick={() => onChange(star)}
        aria-label={`${star} star${star === 1 ? "" : "s"}`}
        className="transition hover:scale-110 disabled:cursor-not-allowed"
      >
        <Star
          size={27}
          className={star <= value ? "fill-luxury-gold text-luxury-gold" : "text-luxury-muted"}
        />
      </button>
    ))}
  </div>
);

export default function MyReviews() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState("all");
  const [toast, setToast] = useState(null);

  const loadReviews = useCallback(async () => {
    if (!user?.id) {
      setItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      setItems(await getMyReviewDashboard(user.id));
    } catch (error) {
      console.error("My reviews loading error:", error);
      setToast({
        type: "error",
        message: error.message || "Could not load your reviews.",
      });
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const openReview = (item) => {
    setSelected(item);
    setRating(item.reviewed ? Number(item.review.rating) : 5);
    setComment(item.reviewed ? item.review.comment || "" : "");
  };

  const closeReview = () => {
    if (submitting) return;
    setSelected(null);
    setRating(5);
    setComment("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selected || submitting) return;

    if (comment.trim().length < 3) {
      setToast({
        type: "error",
        message: "Your comment must contain at least 3 characters.",
      });
      return;
    }

    setSubmitting(true);

    try {
      if (selected.reviewed && selected.review?.id) {
        await updateProductReview({
          reviewId: selected.review.id,
          userId: user.id,
          rating,
          comment: comment.trim(),
        });

        setToast({
          type: "success",
          message: "Your review has been updated successfully.",
        });
      } else {
        await submitProductReview({
          productId: selected.productId,
          userId: user.id,
          rating,
          comment: comment.trim(),
        });

        setToast({
          type: "success",
          message: "Your review has been submitted. Thank you!",
        });
      }

      setSelected(null);
      await loadReviews();
    } catch (error) {
      setToast({
        type: "error",
        message: error.message || "Could not save your review.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const visibleItems = items.filter((item) => {
    if (filter === "reviewed") return item.reviewed;
    if (filter === "pending") return !item.reviewed;
    return true;
  });

  return (
    <main className="min-h-screen bg-luxury-bg px-4 py-8 text-luxury-cream sm:px-8 lg:px-12">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed right-4 top-4 z-[150] flex max-w-sm items-center gap-3 border border-luxury-border bg-luxury-card p-4 shadow-xl"
          >
            {toast.type === "error"
              ? <AlertCircle size={19} className="shrink-0 text-red-400" />
              : <CheckCircle size={19} className="shrink-0 text-luxury-gold" />}
            <p className="flex-1 text-xs">{toast.message}</p>
            <button type="button" onClick={() => setToast(null)} aria-label="Close">
              <X size={15} className="text-luxury-muted" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-5xl">
        <Link
          to="/my-orders"
          className="mb-8 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-luxury-muted hover:text-luxury-gold"
        >
          <ArrowLeft size={16} /> My orders
        </Link>

        <div className="mb-8 border-b border-luxury-border pb-7">
          <p className="text-[10px] font-semibold uppercase tracking-[3px] text-luxury-gold">
            Your experience matters
          </p>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl">My Reviews</h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-luxury-muted">
            Share your experience with pieces you have received. You can edit
            your review whenever you want, but each product can only have one
            review from you.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap gap-2 border-b border-luxury-border pb-4">
          {[
            { value: "all", label: "All products" },
            { value: "pending", label: "Awaiting review" },
            { value: "reviewed", label: "Reviewed" },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilter(tab.value)}
              className={`border px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider transition ${
                filter === tab.value
                  ? "border-luxury-gold bg-luxury-gold text-luxury-bg"
                  : "border-luxury-border text-luxury-muted hover:border-luxury-gold hover:text-luxury-gold"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-20 text-center text-xs uppercase tracking-widest text-luxury-gold">
            Loading your products...
          </div>
        ) : visibleItems.length ? (
          <div className="divide-y divide-luxury-border">
            {visibleItems.map((item) => (
              <div key={item.productId} className="flex gap-4 py-5 sm:gap-6">
                <img
                  src={item.product.image || ""}
                  alt={item.product.name}
                  className="h-24 w-20 shrink-0 border border-luxury-border bg-luxury-card object-cover sm:h-28 sm:w-24"
                />

                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-base sm:text-lg">
                    {item.product.name}
                  </h2>

                  {item.reviewed ? (
                    <>
                      <div className="mt-2 flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={14}
                            className={star <= Number(item.review.rating)
                              ? "fill-luxury-gold text-luxury-gold"
                              : "text-luxury-muted"}
                          />
                        ))}
                        <span className="ml-2 text-[10px] text-luxury-muted">
                          Reviewed
                        </span>
                      </div>

                      <p className="mt-2 line-clamp-2 text-xs leading-6 text-luxury-muted">
                        {item.review.comment}
                      </p>

                      {item.review.adminReply && (
                        <div className="mt-3 border-l-2 border-luxury-gold bg-luxury-card px-3 py-2">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-luxury-gold">
                            Anjola's Jewelry replied
                          </p>
                          <p className="mt-1 text-xs leading-5 text-luxury-muted">
                            {item.review.adminReply}
                          </p>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="mt-2 text-xs text-luxury-muted">
                      Your order has been received. You can now review this product.
                    </p>
                  )}

                  <div className="mt-3">
                    {item.reviewed ? (
                      <button
                        type="button"
                        onClick={() => openReview(item)}
                        className="inline-flex items-center gap-2 border border-luxury-gold px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-luxury-gold transition hover:bg-luxury-gold hover:text-luxury-bg"
                      >
                        <Edit3 size={14} />
                        Edit review
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openReview(item)}
                        className="inline-flex items-center gap-2 border border-luxury-gold bg-luxury-gold px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold"
                      >
                        <MessageSquare size={14} />
                        Write a review
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-luxury-border px-5 py-16 text-center">
            <MessageSquare size={30} className="mx-auto text-luxury-gold" />
            <h2 className="mt-4 font-display text-xl">No products here yet</h2>
            <p className="mt-2 text-xs leading-6 text-luxury-muted">
              Products from orders marked Received will appear here when they
              become eligible for reviews.
            </p>
            <Link
              to="/my-orders"
              className="mt-5 inline-block text-xs font-semibold uppercase tracking-widest text-luxury-gold"
            >
              View my orders
            </Link>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={closeReview}
          >
            <motion.form
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              onSubmit={handleSubmit}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto border border-luxury-border bg-luxury-card p-5 sm:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[2px] text-luxury-gold">
                    Verified purchase review
                  </p>
                  <h2 className="mt-2 font-display text-2xl">
                    {selected.product.name}
                  </h2>
                  <p className="mt-1 text-xs text-luxury-muted">
                    {selected.reviewed ? "Edit your existing review" : "Share your experience"}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={closeReview}
                  aria-label="Close review form"
                >
                  <X size={20} className="text-luxury-muted" />
                </button>
              </div>

              <div className="mt-7">
                <label className="mb-3 block text-[10px] font-semibold uppercase tracking-widest text-luxury-muted">
                  Your star rating
                </label>
                <StarPicker
                  value={rating}
                  onChange={setRating}
                  disabled={submitting}
                />
                <p className="mt-2 text-xs text-luxury-gold">
                  {["", "Poor", "Fair", "Good", "Very good", "Excellent"][rating]}
                </p>
              </div>

              <div className="mt-6">
                <label
                  htmlFor="review-comment"
                  className="mb-2 block text-[10px] font-semibold uppercase tracking-widest text-luxury-muted"
                >
                  Your comment
                </label>
                <textarea
                  id="review-comment"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  rows={5}
                  minLength={3}
                  maxLength={1000}
                  required
                  disabled={submitting}
                  placeholder="Tell us what you think about this piece..."
                  className="w-full resize-y border border-luxury-border bg-luxury-bg p-4 text-sm text-luxury-cream outline-none placeholder:text-luxury-muted focus:border-luxury-gold disabled:opacity-50"
                />
                <p className="mt-1 text-right text-[10px] text-luxury-muted">
                  {comment.length}/1000
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting || comment.trim().length < 3}
                className="mt-6 flex w-full items-center justify-center gap-2 border border-luxury-gold bg-luxury-gold px-5 py-4 text-xs font-semibold uppercase tracking-widest text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold disabled:cursor-not-allowed disabled:opacity-50"
              >
                {selected.reviewed ? <Edit3 size={16} /> : <Send size={16} />}
                {submitting
                  ? "Saving..."
                  : selected.reviewed
                    ? "Update review"
                    : "Submit review"}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
