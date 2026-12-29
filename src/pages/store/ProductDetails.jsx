
import { useState, useEffect, useMemo, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Check, Heart, Minus, Plus, ShoppingBag,
  ShieldCheck, Truck, Tag, Sparkles, X, Star, MessageSquare, Edit3,
} from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import { useCollections } from "../../context/CollectionContext";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useAuth } from "../../context/AuthContext";
import ProductCard from "../../components/products/ProductCard";
import { getEvents } from "../../services/productService";
import {
  getProductReviews,
  getProductReviewSummary,
  getCustomerReviewState,
  submitProductReview,
  updateProductReview,
} from "../../services/reviewService";

const money = (amount) => new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
}).format(Number(amount) || 0);

const getDiscount = (price, compareAtPrice) => {
  const current = Number(price);
  const original = Number(compareAtPrice);
  if (!original || original <= current) return 0;
  return Math.round(((original - current) / original) * 100);
};

function RatingStars({ rating, size = 15 }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} size={size}
          className={star <= rating ? "fill-luxury-gold text-luxury-gold" : "text-luxury-muted"} />
      ))}
    </div>
  );
}

export default function ProductDetails() {
  const { slug } = useParams();
  const { products, loadingProducts } = useProducts();
  const { collections } = useCollections();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist, busyProducts } = useWishlist();
  const { user } = useAuth();

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [events, setEvents] = useState([]);
  const [toast, setToast] = useState("");
  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState({ average: null, count: 0 });
  const [reviewState, setReviewState] = useState({ eligible: false, reviewed: false, review: null });
  const [reviewLoading, setReviewLoading] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const product = products.find((item) => item.slug === slug);
  const liked = product ? isInWishlist(product.id) : false;
  const wishlistBusy = product ? busyProducts?.includes(product.id) : false;

  useEffect(() => {
    setQuantity(1);
    setAdded(false);
  }, [product?.id]);

  useEffect(() => {
    let mounted = true;
    getEvents()
      .then((data) => { if (mounted) setEvents(data || []); })
      .catch((error) => console.error("Could not load events:", error));
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadProductReviews = useCallback(async () => {
    if (!product?.id) return;

    setReviewLoading(true);
    try {
      const [reviewList, summary] = await Promise.all([
        getProductReviews(product.id),
        getProductReviewSummary(product.id),
      ]);

      setReviews(reviewList);
      setReviewSummary(summary);

      if (user?.id) {
        const state = await getCustomerReviewState(product.id, user.id);
        setReviewState(state);
      } else {
        setReviewState({ eligible: false, reviewed: false, review: null });
      }
    } catch (error) {
      console.error("Could not load product reviews:", error);
      setToast(error.message || "Could not load product reviews.");
    } finally {
      setReviewLoading(false);
    }
  }, [product?.id, user?.id]);

  useEffect(() => {
    loadProductReviews();
  }, [loadProductReviews]);

  const collection = useMemo(() => {
    if (!product) return null;
    return collections.find((item) => item.id === product.collectionId) ||
      collections.find((item) => item.name === product.category) || null;
  }, [product, collections]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products.filter((item) => {
      if (item.id === product.id) return false;
      if (product.collectionId && item.collectionId) {
        return item.collectionId === product.collectionId;
      }
      return item.category === product.category;
    }).slice(0, 4);
  }, [products, product]);

  const event = events.find((item) => item.id === product?.eventId);
  const hasEvent = Boolean(event?.name);
  const discount = product ? getDiscount(product.price, product.compareAtPrice) : 0;
  const stock = Number(product?.stock) || 0;

  const handleWishlist = async () => {
    if (!product || wishlistBusy) return;
    await toggleWishlist(product);
  };

  const handleAddToBag = () => {
    if (!product || stock < 1 || quantity > stock || added) return;
    addToCart(product, quantity);
    setAdded(true);
    setToast(`${quantity} ${quantity === 1 ? "item" : "items"} added to your bag.`);
  };

  const openReviewForm = () => {
    setRating(reviewState.review?.rating || 5);
    setComment(reviewState.review?.comment || "");
    document.getElementById("product-review-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleReviewSubmit = async (event) => {
    event.preventDefault();
    if (!user?.id || !product || submittingReview) return;

    setSubmittingReview(true);
    try {
      if (reviewState.reviewed && reviewState.review?.id) {
        await updateProductReview({
          reviewId: reviewState.review.id,
          userId: user.id,
          rating,
          comment,
        });
        setToast("Your review has been updated.");
      } else {
        await submitProductReview({
          productId: product.id,
          userId: user.id,
          rating,
          comment,
        });
        setToast("Thank you! Your review has been submitted.");
      }

      await loadProductReviews();
    } catch (error) {
      setToast(error.message || "Could not save your review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loadingProducts) {
    return (
      <section className="flex min-h-screen items-center justify-center bg-luxury-bg text-luxury-gold">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin border-2 border-luxury-gold/20 border-t-luxury-gold" />
          <p className="mt-4 text-xs uppercase tracking-[0.25em]">Loading piece...</p>
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="min-h-screen bg-luxury-bg px-6 py-24 text-center text-luxury-cream">
        <h1 className="font-display text-4xl">Product not found</h1>
        <p className="mt-4 text-luxury-muted">This piece may no longer be available.</p>
        <Link to="/shop" className="mt-8 inline-flex items-center gap-3 border border-luxury-gold bg-luxury-gold px-7 py-4 text-xs font-semibold tracking-widest text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold">
          <ArrowLeft size={17} /> BACK TO SHOP
        </Link>
      </section>
    );
  }

  return (
    <main className="min-h-screen bg-luxury-bg px-5 pb-20 pt-8 text-luxury-cream sm:px-8 lg:px-12">
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed right-5 top-5 z-50 flex items-center gap-3 border border-luxury-gold/40 bg-luxury-card px-5 py-4 text-sm text-luxury-cream shadow-xl">
            <Check size={18} className="text-luxury-gold" />
            <span>{toast}</span>
            <button type="button" onClick={() => setToast("")} aria-label="Close notification"><X size={16} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <Link to="/shop" className="mb-10 inline-flex items-center gap-3 text-xs uppercase tracking-widest text-luxury-muted transition hover:text-luxury-gold">
        <ArrowLeft size={17} /> Back to collection
      </Link>

      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="relative">
          {hasEvent && (
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
              className="mb-3 flex items-center gap-3 border border-luxury-gold bg-luxury-gold px-5 py-4 text-luxury-bg shadow-lg">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-luxury-bg/30"><Sparkles size={21} /></div>
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-extrabold uppercase tracking-[2.5px] opacity-75">Featured Event</p>
                <p className="mt-1 truncate font-display text-lg font-bold sm:text-xl">{event.name}</p>
              </div>
              <Sparkles size={19} className="shrink-0 opacity-70" />
            </motion.div>
          )}

          <div className="relative overflow-hidden border border-luxury-border bg-luxury-card">
            <img src={product.image || product.images?.[0] || ""} alt={product.name} className="aspect-[4/5] w-full object-cover" />
            {discount > 0 && (
              <span className="absolute left-5 top-5 flex items-center gap-2 bg-luxury-gold px-4 py-3 text-xs font-semibold tracking-wider text-luxury-bg">
                <Tag size={15} /> {discount}% OFF
              </span>
            )}
          </div>

          <button type="button" onClick={handleWishlist} disabled={wishlistBusy}
            aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
            className="absolute right-5 top-5 flex h-12 w-12 items-center justify-center border border-white/20 bg-black/60 text-white backdrop-blur transition hover:border-luxury-gold hover:text-luxury-gold disabled:opacity-50">
            <Heart size={20} className={liked ? "fill-luxury-gold text-luxury-gold" : "text-luxury-cream"} />
          </button>
        </div>

        <div className="flex flex-col justify-center">
          <p className="text-xs uppercase tracking-[0.3em] text-luxury-gold">{collection?.name || product.category}</p>
          <h1 className="mt-5 font-display text-4xl leading-tight sm:text-5xl">{product.name}</h1>

          {reviewSummary.count > 0 && (
            <a href="#product-reviews" className="mt-4 flex w-fit items-center gap-2 transition hover:opacity-80">
              <RatingStars rating={Math.round(reviewSummary.average)} />
              <span className="text-sm font-semibold text-luxury-gold">{reviewSummary.average.toFixed(1)}</span>
              <span className="text-xs text-luxury-muted">({reviewSummary.count} {reviewSummary.count === 1 ? "review" : "reviews"})</span>
            </a>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="text-2xl font-semibold text-luxury-gold">{money(product.price)}</span>
            {discount > 0 && (
              <>
                <span className="text-lg text-luxury-muted line-through">{money(product.compareAtPrice)}</span>
                <span className="border border-luxury-gold/30 px-3 py-1 text-xs font-semibold text-luxury-gold">SAVE {discount}%</span>
              </>
            )}
          </div>

          {discount > 0 && <p className="mt-2 text-xs text-luxury-muted">You save {money(Number(product.compareAtPrice) - Number(product.price))} on this piece.</p>}

          <div className="my-8 h-px bg-luxury-border" />
          <p className="text-sm leading-8 text-luxury-muted">{product.description || "A carefully selected piece from Anjola's Jewelry."}</p>

          <div className="mt-7 flex items-center gap-3 text-xs uppercase tracking-wider">
            <span className={`h-2 w-2 ${stock > 0 ? "bg-emerald-400" : "bg-red-400"}`} />
            <span className="text-luxury-muted">{stock > 0 ? `${stock} available` : "Out of stock"}</span>
          </div>

          <div className="mt-9">
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-luxury-muted">Quantity</p>
            <div className="flex w-fit items-center border border-luxury-border">
              <button type="button" onClick={() => setQuantity((current) => Math.max(1, current - 1))} disabled={quantity <= 1 || stock < 1} className="p-3 transition hover:text-luxury-gold disabled:opacity-30"><Minus size={16} /></button>
              <span className="min-w-12 text-center text-sm">{quantity}</span>
              <button type="button" onClick={() => setQuantity((current) => Math.min(stock, current + 1))} disabled={quantity >= stock} className="p-3 transition hover:text-luxury-gold disabled:opacity-30"><Plus size={16} /></button>
            </div>
          </div>

          <button type="button" onClick={handleAddToBag} disabled={stock < 1 || added}
            className="mt-8 flex w-full items-center justify-center gap-3 border border-luxury-gold bg-luxury-gold px-8 py-5 text-xs font-semibold tracking-[0.2em] text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold disabled:cursor-not-allowed disabled:opacity-40">
            {added ? <Check size={19} /> : <ShoppingBag size={19} />}
            {stock < 1 ? "OUT OF STOCK" : added ? "ADDED TO BAG" : "ADD TO BAG"}
          </button>

          <div className="mt-8 grid gap-5 border-t border-luxury-border pt-7 sm:grid-cols-2">
            <div className="flex items-center gap-3"><Truck className="shrink-0 text-luxury-gold" size={21} /><span className="text-xs leading-6 text-luxury-muted">Delivery information available at checkout</span></div>
            <div className="flex items-center gap-3"><ShieldCheck className="shrink-0 text-luxury-gold" size={21} /><span className="text-xs leading-6 text-luxury-muted">Carefully selected jewelry</span></div>
          </div>
        </div>
      </div>

      <section id="product-reviews" className="mx-auto mt-24 max-w-6xl border-t border-luxury-border pt-14">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[3px] text-luxury-gold">Customer experiences</p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl">Reviews & Ratings</h2>
            <p className="mt-2 text-sm text-luxury-muted">Real feedback from customers who have received this piece.</p>
          </div>

          {reviewSummary.count > 0 && (
            <div className="border border-luxury-border px-5 py-4">
              <div className="flex items-center gap-2"><Star size={20} className="fill-luxury-gold text-luxury-gold" /><span className="font-display text-2xl text-luxury-gold">{reviewSummary.average.toFixed(1)}</span></div>
              <p className="mt-1 text-[10px] text-luxury-muted">{reviewSummary.count} verified {reviewSummary.count === 1 ? "review" : "reviews"}</p>
            </div>
          )}
        </div>

        {user && reviewState.eligible && (
          <form id="product-review-form" onSubmit={handleReviewSubmit} className="mt-8 border border-luxury-gold/30 bg-luxury-card p-5 sm:p-7">
            <p className="text-[10px] font-semibold uppercase tracking-[2px] text-luxury-gold">Verified purchase</p>
            <h3 className="mt-2 font-display text-xl">{reviewState.reviewed ? "Edit your review" : "Share your experience"}</h3>
            <p className="mt-2 text-xs text-luxury-muted">
              {reviewState.reviewed ? "You can update your rating and comment below." : "Your order has been received. You can leave one review for this product."}
            </p>

            <div className="mt-5">
              <label className="mb-3 block text-[10px] uppercase tracking-widest text-luxury-muted">Your rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button key={value} type="button" onClick={() => setRating(value)} aria-label={`Rate ${value} stars`}>
                    <Star size={27} className={value <= rating ? "fill-luxury-gold text-luxury-gold" : "text-luxury-muted"} />
                  </button>
                ))}
              </div>
            </div>

            <label htmlFor="product-review-comment" className="mb-2 mt-5 block text-[10px] uppercase tracking-widest text-luxury-muted">Your comment</label>
            <textarea id="product-review-comment" value={comment} onChange={(event) => setComment(event.target.value)}
              rows={4} minLength={3} maxLength={1000} required
              placeholder="Tell other customers about your experience..."
              className="w-full resize-y border border-luxury-border bg-luxury-bg p-4 text-sm outline-none placeholder:text-luxury-muted focus:border-luxury-gold" />

            <button type="submit" disabled={submittingReview || comment.trim().length < 3}
              className="mt-4 border border-luxury-gold bg-luxury-gold px-6 py-3 text-[10px] font-semibold uppercase tracking-widest text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold disabled:opacity-50">
              {submittingReview ? "Saving..." : reviewState.reviewed ? "Save changes" : "Submit review"}
            </button>
          </form>
        )}

        {user && reviewState.reviewed && (
          <button type="button" onClick={openReviewForm}
            className="mt-5 inline-flex items-center gap-2 border border-luxury-gold px-5 py-3 text-xs font-semibold uppercase tracking-wider text-luxury-gold hover:bg-luxury-gold hover:text-luxury-bg">
            <Edit3 size={15} /> Edit your review
          </button>
        )}

        {!user && (
          <p className="mt-6 text-xs text-luxury-muted">Sign in and receive an order containing this product to leave a review.</p>
        )}

        {user && !reviewState.eligible && !reviewState.reviewed && (
          <p className="mt-6 text-xs text-luxury-muted">You can review this product after an order containing it has been marked Received.</p>
        )}

        {reviewLoading ? (
          <p className="py-12 text-center text-xs text-luxury-muted">Loading reviews...</p>
        ) : reviews.length ? (
          <div className="mt-8 divide-y divide-luxury-border border-y border-luxury-border">
            {reviews.map((review) => (
              <article key={review.id} className="py-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-luxury-cream">{review.customerName}</p>
                    <p className="mt-1 text-[10px] text-luxury-muted">
                      {new Date(review.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}
                    </p>
                  </div>
                  <RatingStars rating={review.rating} />
                </div>

                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-luxury-muted">{review.comment}</p>

                {review.adminReplies?.length > 0 && (
                  <div className="mt-5 space-y-3 border-l-2 border-luxury-gold pl-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[2px] text-luxury-gold">
                      Anjola's Jewelry — Admin replies
                    </p>
                    {review.adminReplies.map((reply) => (
                      <div key={reply.id} className="bg-luxury-card p-4">
                        <p className="whitespace-pre-line text-sm leading-7 text-luxury-cream">{reply.reply}</p>
                        <p className="mt-2 text-[10px] text-luxury-muted">
                          {new Date(reply.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 border border-luxury-border px-5 py-12 text-center">
            <MessageSquare size={27} className="mx-auto text-luxury-gold" />
            <p className="mt-3 font-display text-xl">Be the first to review this piece</p>
            <p className="mt-2 text-xs text-luxury-muted">Customer ratings will appear here after a verified purchase review is submitted.</p>
          </div>
        )}
      </section>

      {relatedProducts.length > 0 && (
        <section className="mx-auto mt-24 max-w-7xl border-t border-luxury-border pt-16">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.3em] text-luxury-gold">Complete the look</p>
              <h2 className="font-display text-3xl sm:text-4xl">You May Also Like</h2>
              <p className="mt-3 text-sm text-luxury-muted">More pieces from {collection?.name || product.category}.</p>
            </div>
            <Link to={`/shop?category=${encodeURIComponent(collection?.name || product.category)}`} className="border-b border-luxury-gold pb-2 text-xs uppercase tracking-widest text-luxury-gold transition hover:text-luxury-cream">
              View collection
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} event={events.find((entry) => entry.id === item.eventId)} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
