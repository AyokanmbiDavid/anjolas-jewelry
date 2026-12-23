
import { Link } from "react-router-dom";
import { Heart, ArrowUpRight, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "../../context/CartContext";
import {
  isInWishlist,
  toggleWishlist,
} from "../../utils/wishlist";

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

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [liked, setLiked] = useState(() => isInWishlist(product.id));

  useEffect(() => {
    setLiked(isInWishlist(product.id));
  }, [product.id]);

  const handleWishlist = (event) => {
    event.preventDefault();
    event.stopPropagation();

    toggleWishlist(product);
    setLiked(isInWishlist(product.id));
  };

  const handleAddToCart = () => {
    addToCart(product, 1);
  };

  const discount = getDiscount(product.price, product.compareAtPrice);
  const outOfStock = Number(product.stock) < 1;

  return (
    <article className="group min-w-0">
      {/* PRODUCT IMAGE */}
      <div className="relative overflow-hidden border border-luxury-border bg-luxury-card">
        <Link
          to={`/product/${product.slug}`}
          className="block overflow-hidden"
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </Link>

        {/* DISCOUNT BADGE */}
        {discount > 0 && (
          <span className="absolute left-3 top-3 z-10 border border-luxury-gold bg-luxury-gold px-3 py-2 text-[9px] font-bold tracking-[1.5px] text-luxury-bg">
            SAVE {discount}%
          </span>
        )}

        {/* OUT OF STOCK BADGE */}
        {outOfStock && (
          <span className="absolute bottom-3 left-3 z-10 border border-luxury-border bg-luxury-bg/90 px-3 py-2 text-[9px] font-semibold tracking-[1.5px] text-luxury-cream">
            SOLD OUT
          </span>
        )}

        {/* WISHLIST BUTTON */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center border border-luxury-border bg-luxury-bg/90 text-luxury-cream transition hover:border-luxury-gold hover:text-luxury-gold"
        >
          <Heart
            size={17}
            strokeWidth={1.6}
            className={liked ? "fill-luxury-gold text-luxury-gold" : ""}
          />
        </button>

        {/* VIEW PRODUCT */}
        <Link
          to={`/product/${product.slug}`}
          className="absolute bottom-0 left-0 right-0 hidden items-center justify-center gap-2 bg-luxury-gold px-3 py-4 text-[10px] font-semibold tracking-[2px] text-luxury-bg opacity-0 transition duration-300 group-hover:opacity-100 sm:flex"
        >
          VIEW PRODUCT
          <ArrowUpRight size={15} />
        </Link>
      </div>

      {/* PRODUCT DETAILS */}
      <div className="border-b border-luxury-border pb-4 pt-4">
        <p className="text-[9px] font-medium uppercase tracking-[2px] text-luxury-gold">
          {product.category}
        </p>

        <Link
          to={`/product/${product.slug}`}
          className="mt-2 block font-display text-base leading-snug text-luxury-cream transition hover:text-luxury-gold sm:text-lg"
        >
          {product.name}
        </Link>

        {/* PRICE */}
        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-sm font-semibold text-luxury-gold sm:text-base">
            {money(product.price)}
          </span>

          {discount > 0 && (
            <>
              <span className="text-xs text-luxury-muted line-through">
                {money(product.compareAtPrice)}
              </span>

              <span className="text-[9px] font-semibold tracking-wider text-luxury-gold">
                {discount}% OFF
              </span>
            </>
          )}
        </div>

        {discount > 0 && (
          <p className="mt-1 text-[10px] text-luxury-muted">
            You save {money(Number(product.compareAtPrice) - Number(product.price))}
          </p>
        )}

        {/* ADD TO BAG */}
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
