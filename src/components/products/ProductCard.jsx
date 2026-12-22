import { Link } from "react-router-dom";
import { Heart, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import {
  isInWishlist,
  toggleWishlist,
} from "../../utils/wishlist";

const money = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

export default function ProductCard({ product }) {
  const [liked, setLiked] = useState(() =>
  isInWishlist(product.id)
);

useEffect(() => {
  setLiked(isInWishlist(product.id));
}, [product.id]);

const handleWishlist = (e) => {
  e.preventDefault();
  e.stopPropagation();

  toggleWishlist(product);
  setLiked(isInWishlist(product.id));
};
  
  return (
    <div className="group">
      <div className="relative overflow-hidden border border-luxury-border bg-luxury-card">
        <Link to={`/product/${product.slug}`}>
          <img
            src={product.image}
            alt={product.name}
            className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-105"
          />
        </Link>
        
<button
  type="button"
  onClick={handleWishlist}
  aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
  className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center border border-luxury-gold/30 bg-luxury-bg text-luxury-cream transition hover:border-luxury-gold"
>
  <Heart
    size={18}
    className={
      liked
        ? "fill-luxury-gold text-luxury-gold"
        : "text-luxury-cream"
    }
  />
</button>
        

        <Link
          to={`/product/${product.slug}`}
          className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-2 bg-luxury-gold px-4 py-4 text-xs font-semibold tracking-widest text-luxury-bg opacity-0 transition duration-300 group-hover:opacity-100"
        >
          VIEW DETAILS
          <ArrowUpRight size={15} />
        </Link>
      </div>

      <div className="pt-4">
        <p className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold">
          {product.category}
        </p>

        <Link
          to={`/product/${product.slug}`}
          className="mt-2 block font-display text-lg text-luxury-cream transition hover:text-luxury-gold"
        >
          {product.name}
        </Link>

        <p className="mt-2 text-sm text-luxury-muted">
          {money(product.price)}
        </p>
      </div>
    </div>
  );
}