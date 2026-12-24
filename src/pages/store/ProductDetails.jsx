
import { useState, useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Check, Heart, Minus, Plus, ShoppingBag,
  ShieldCheck, Truck, Tag, Sparkles, X
} from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import { useCollections } from "../../context/CollectionContext";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import ProductCard from "../../components/products/ProductCard";
import { getEvents } from "../../services/productService";

const money = (amount) => new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0
}).format(Number(amount) || 0);

const getDiscount = (price, compareAtPrice) => {
  const current = Number(price);
  const original = Number(compareAtPrice);
  if (!original || original <= current) return 0;
  return Math.round(((original - current) / original) * 100);
};

export default function ProductDetails() {
  const { slug } = useParams();
  const { products, loadingProducts } = useProducts();
  const { collections } = useCollections();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist, busyProducts } = useWishlist();

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [events, setEvents] = useState([]);
  const [toast, setToast] = useState("");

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
      .then((data) => {
        if (mounted) setEvents(data || []);
      })
      .catch((error) => console.error("Could not load events:", error.message));
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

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
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed right-5 top-5 z-50 flex items-center gap-3 border border-luxury-gold/40 bg-luxury-card px-5 py-4 text-sm text-luxury-cream shadow-xl"
          >
            <Check size={18} className="text-luxury-gold" />
            {toast}
            <button onClick={() => setToast("")} aria-label="Close notification">
              <X size={16} className="text-luxury-muted" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <Link to="/shop" className="mb-10 inline-flex items-center gap-3 text-xs uppercase tracking-widest text-luxury-muted transition hover:text-luxury-gold">
        <ArrowLeft size={17} /> Back to collection
      </Link>

      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="relative">
          <div className="relative overflow-hidden border border-luxury-border bg-luxury-card">
            <img
              src={product.image || product.images?.[0] || ""}
              alt={product.name}
              className="aspect-[4/5] w-full object-cover"
            />
            {discount > 0 && (
              <span className="absolute left-5 top-5 flex items-center gap-2 bg-luxury-gold px-4 py-3 text-xs font-semibold tracking-wider text-luxury-bg">
                <Tag size={15} /> {discount}% OFF
              </span>
            )}
            {event?.name && (
              <span className="absolute left-5 top-16 flex max-w-[85%] items-center gap-2 border border-luxury-gold/40 bg-black/75 px-4 py-3 text-xs font-semibold text-luxury-gold backdrop-blur">
                <Sparkles size={15} className="shrink-0" />
                <span className="truncate">{event.name}</span>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleWishlist}
            disabled={wishlistBusy}
            aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
            className="absolute right-5 top-5 flex h-12 w-12 items-center justify-center border border-white/20 bg-black/60 text-white backdrop-blur transition hover:border-luxury-gold hover:text-luxury-gold disabled:opacity-50"
          >
            <Heart size={20} className={liked ? "fill-luxury-gold text-luxury-gold" : "text-luxury-cream"} />
          </button>
        </div>

        <div className="flex flex-col justify-center">
          <p className="text-xs uppercase tracking-[0.3em] text-luxury-gold">
            {collection?.name || product.category}
          </p>
          <h1 className="mt-5 font-display text-4xl leading-tight sm:text-5xl">{product.name}</h1>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="text-2xl font-semibold text-luxury-gold">{money(product.price)}</span>
            {discount > 0 && (
              <>
                <span className="text-lg text-luxury-muted line-through">{money(product.compareAtPrice)}</span>
                <span className="border border-luxury-gold/30 px-3 py-1 text-xs font-semibold text-luxury-gold">SAVE {discount}%</span>
              </>
            )}
          </div>

          {discount > 0 && (
            <p className="mt-2 text-xs text-luxury-muted">
              You save {money(Number(product.compareAtPrice) - Number(product.price))} on this piece.
            </p>
          )}

          <div className="my-8 h-px bg-luxury-border" />
          <p className="text-sm leading-8 text-luxury-muted">{product.description || "A carefully selected piece from Anjola's Jewelry."}</p>

          <div className="mt-7 flex items-center gap-3 text-xs uppercase tracking-wider">
            <span className={`h-2 w-2 ${stock > 0 ? "bg-emerald-400" : "bg-red-400"}`} />
            <span className="text-luxury-muted">{stock > 0 ? `${stock} available` : "Out of stock"}</span>
          </div>

          <div className="mt-9">
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-luxury-muted">Quantity</p>
            <div className="flex w-fit items-center border border-luxury-border">
              <button
                type="button"
                onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                disabled={quantity <= 1 || stock < 1}
                className="p-3 transition hover:text-luxury-gold disabled:opacity-30"
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>
              <span className="min-w-12 text-center text-sm">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((current) => Math.min(stock, current + 1))}
                disabled={quantity >= stock}
                className="p-3 transition hover:text-luxury-gold disabled:opacity-30"
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToBag}
            disabled={stock < 1 || added}
            className="mt-8 flex w-full items-center justify-center gap-3 border border-luxury-gold bg-luxury-gold px-8 py-5 text-xs font-semibold tracking-[0.2em] text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold disabled:cursor-not-allowed disabled:opacity-40"
          >
            {added ? <Check size={19} /> : <ShoppingBag size={19} />}
            {stock < 1 ? "OUT OF STOCK" : added ? "ADDED TO BAG" : "ADD TO BAG"}
          </button>

          <div className="mt-8 grid gap-5 border-t border-luxury-border pt-7 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <Truck className="shrink-0 text-luxury-gold" size={21} />
              <span className="text-xs leading-6 text-luxury-muted">Delivery information available at checkout</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="shrink-0 text-luxury-gold" size={21} />
              <span className="text-xs leading-6 text-luxury-muted">Carefully selected jewelry</span>
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mx-auto mt-24 max-w-7xl border-t border-luxury-border pt-16">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.3em] text-luxury-gold">Complete the look</p>
              <h2 className="font-display text-3xl sm:text-4xl">You May Also Like</h2>
              <p className="mt-3 text-sm text-luxury-muted">
                More pieces from {collection?.name || product.category}.
              </p>
            </div>
            <Link
              to={`/shop?category=${encodeURIComponent(collection?.name || product.category)}`}
              className="border-b border-luxury-gold pb-2 text-xs uppercase tracking-widest text-luxury-gold transition hover:text-luxury-cream"
            >
              View collection
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                event={events.find((entry) => entry.id === item.eventId)}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
