
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, ArrowUpRight, ShoppingBag, Sparkles, Star } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { getProductReviewSummary } from "../../services/reviewService";

const money = (amount) =>
  new Intl.NumberFormat("en-NG", {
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

export default function ProductCard({ product, event }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist, busyProducts } = useWishlist();

  const [reviewSummary, setReviewSummary] = useState(null);

  const liked = isInWishlist(product.id);
  const wishlistBusy = busyProducts.includes(product.id);
  const discount = getDiscount(product.price, product.compareAtPrice);
  const outOfStock = Number(product.stock) < 1;
  const hasEvent = Boolean(event?.id && event?.name);

  useEffect(() => {
    let mounted = true;

    getProductReviewSummary(product.id)
      .then((summary) => {
        if (mounted) setReviewSummary(summary);
      })
      .catch((error) => console.error("Product rating error:", error));

    return () => {
      mounted = false;
    };
  }, [product.id]);

  const openProduct = () => navigate(`/product/${product.slug}`);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openProduct();
    }
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!wishlistBusy) toggleWishlist(product);
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!outOfStock) addToCart(product, 1);
  };

  return (
    <article
      onClick={openProduct}
      onKeyDown={handleKeyDown}
      role="link"
      tabIndex={0}
      aria-label={`View ${product.name}`}
      className="group min-w-0 cursor-pointer"
    >
      <div className="relative overflow-hidden border border-luxury-border bg-luxury-card">
        <div className="block overflow-hidden">
          <img
            src={product.image || product.images?.[0]}
            alt={product.name}
            loading="lazy"
            className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>

        {hasEvent && (
          <div className="absolute left-0 right-12 top-0 z-10 flex min-h-11 items-center gap-2 bg-luxury-gold px-3 py-2 text-luxury-bg shadow-lg sm:min-h-12 sm:px-4">
            <Sparkles size={17} strokeWidth={2.5} className="shrink-0" />
            <div className="min-w-0">
              <p className="text-[8px] font-extrabold uppercase tracking-[2px] opacity-75">Special Event</p>
              <p className="truncate text-[11px] font-extrabold uppercase tracking-[1px] sm:text-xs">{event.name}</p>
            </div>
          </div>
        )}

        {discount > 0 && (
          <span className={`absolute ${hasEvent ? "left-3 top-14" : "left-3 top-3"} z-10 border border-luxury-gold bg-luxury-bg px-3 py-2 text-[9px] font-bold tracking-[1.5px] text-luxury-gold`}>
            SAVE {discount}%
          </span>
        )}

        {outOfStock && (
          <span className="absolute bottom-3 left-3 z-10 border border-luxury-border bg-luxury-bg/90 px-3 py-2 text-[9px] font-semibold tracking-[1.5px] text-luxury-cream">
            SOLD OUT
          </span>
        )}

        <button
          type="button"
          onClick={handleWishlist}
          disabled={wishlistBusy}
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center border border-luxury-border bg-luxury-bg/95 text-luxury-cream transition hover:border-luxury-gold hover:text-luxury-gold disabled:opacity-50"
        >
          <Heart size={17} strokeWidth={1.6} className={liked ? "fill-luxury-gold text-luxury-gold" : ""} />
        </button>

        <div className="pointer-events-none absolute bottom-0 left-0 right-0 hidden items-center justify-center gap-2 bg-luxury-gold px-3 py-4 text-[10px] font-semibold tracking-[2px] text-luxury-bg opacity-0 transition duration-300 group-hover:opacity-100 sm:flex">
          VIEW PRODUCT <ArrowUpRight size={15} />
        </div>
      </div>

      <div className="border-b border-luxury-border pb-4 pt-4">
        <p className="text-[9px] font-medium uppercase tracking-[2px] text-luxury-gold">{product.category}</p>

        <h3 className="mt-2 block font-display text-base leading-snug text-luxury-cream transition group-hover:text-luxury-gold sm:text-lg">
          {product.name}
        </h3>

        {reviewSummary?.count > 0 && (
          <div className="mt-2 flex items-center gap-1.5">
            <Star size={13} className="fill-luxury-gold text-luxury-gold" />
            <span className="text-xs font-semibold text-luxury-gold">{reviewSummary.average.toFixed(1)}</span>
            <span className="text-[10px] text-luxury-muted">({reviewSummary.count} {reviewSummary.count === 1 ? "review" : "reviews"})</span>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-sm font-semibold text-luxury-gold sm:text-base">{money(product.price)}</span>

          {discount > 0 && (
            <>
              <span className="text-xs text-luxury-muted line-through">{money(product.compareAtPrice)}</span>
              <span className="text-[9px] font-semibold tracking-wider text-luxury-gold">{discount}% OFF</span>
            </>
          )}
        </div>

        {discount > 0 && (
          <p className="mt-1 text-[10px] text-luxury-muted">
            You save {money(Number(product.compareAtPrice) - Number(product.price))}
          </p>
        )}

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={outOfStock}
          className="mt-4 flex w-full items-center justify-center gap-2 border border-luxury-gold px-4 py-3 text-[10px] font-semibold tracking-[1.5px] text-luxury-gold transition hover:bg-luxury-gold hover:text-luxury-bg disabled:cursor-not-allowed disabled:border-luxury-border disabled:text-luxury-muted disabled:hover:bg-transparent"
        >
          <ShoppingBag size={15} />
          {outOfStock ? "OUT OF STOCK" : "ADD TO BAG"}
        </button>
      </div>
    </article>
  );
}
