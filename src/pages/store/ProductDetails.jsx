import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  ShieldCheck,
  Truck,
} from "lucide-react";
import products from "../../data/products";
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

export default function ProductDetails() {
  const { slug } = useParams();
  const product = products.find((item) => item.slug === slug);

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [liked, setLiked] = useState(false);

useEffect(() => {
  if (product) {
    setLiked(isInWishlist(product.id));
  }
}, [product?.id]);

const handleWishlist = () => {
  if (!product) return;

  toggleWishlist(product);
  setLiked(isInWishlist(product.id));
};
  
  if (!product) {
    return (
      <section className="min-h-screen bg-luxury-bg px-6 py-24 text-center text-luxury-cream">
        <h1 className="font-display text-4xl">Product not found</h1>
        <p className="mt-4 text-luxury-muted">
          This piece may no longer be available.
        </p>
        <Link
          to="/shop"
          className="mt-8 inline-flex items-center gap-3 border border-luxury-gold bg-luxury-gold px-7 py-4 text-xs font-semibold tracking-widest text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold"
        >
          <ArrowLeft size={17} />
          BACK TO SHOP
        </Link>
      </section>
    );
  }

  const addToBag = () => {
    const savedCart = JSON.parse(
      localStorage.getItem("anjola-cart") || "[]"
    );

    const existingItem = savedCart.find(
      (item) => item.productId === product.id
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      savedCart.push({
        productId: product.id,
        quantity,
      });
    }

    localStorage.setItem("anjola-cart", JSON.stringify(savedCart));
    setAdded(true);
  };

  return (
    <main className="min-h-screen bg-luxury-bg px-5 pb-20 pt-8 text-luxury-cream sm:px-8 lg:px-12">

      <Link
        to="/shop"
        className="mb-10 inline-flex items-center gap-3 text-xs uppercase tracking-widest text-luxury-muted transition hover:text-luxury-gold"
      >
        <ArrowLeft size={17} />
        Back to collection
      </Link>

      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:gap-16">

        {/* Product image */}
        <div className="relative">
          <div className="overflow-hidden border border-luxury-border bg-luxury-card">
            <img
              src={product.image}
              alt={product.name}
              className="aspect-[4/5] w-full object-cover"
            />
          </div>

          <button
            onClick={handleWishlist}
            aria-label="Toggle wishlist"
            className="absolute right-5 top-5 flex h-12 w-12 items-center justify-center border border-white/20 bg-black/60 text-white backdrop-blur transition hover:border-luxury-gold hover:text-luxury-gold"
          >
            <Heart
              size={20}
              className={
  liked
    ? "fill-luxury-gold text-luxury-gold"
    : "text-luxury-cream"
}
            />
          </button>
        </div>

        {/* Product information */}
        <div className="flex flex-col justify-center">

          <p className="text-xs uppercase tracking-[0.3em] text-luxury-gold">
            {product.category}
          </p>

          <h1 className="mt-5 font-display text-4xl leading-tight sm:text-5xl">
            {product.name}
          </h1>

          <p className="mt-5 text-2xl text-luxury-gold">
            {money(product.price)}
          </p>

          <div className="my-8 h-px bg-luxury-border" />

          <p className="text-sm leading-8 text-luxury-muted">
            {product.description}
          </p>

          <div className="mt-7 flex items-center gap-3 text-xs uppercase tracking-wider">
            <span
              className={`h-2 w-2 ${
                product.stock > 0 ? "bg-emerald-400" : "bg-red-400"
              }`}
            />
            <span className="text-luxury-muted">
              {product.stock > 0
                ? "Available for purchase"
                : "Out of stock"}
            </span>
          </div>

          {/* Quantity selector */}
          <div className="mt-9">
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-luxury-muted">
              Quantity
            </p>

            <div className="flex w-fit items-center border border-luxury-border">
              <button
                onClick={() =>
                  setQuantity((q) => Math.max(1, q - 1))
                }
                className="p-3 transition hover:text-luxury-gold"
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>

              <span className="min-w-12 text-center text-sm">
                {quantity}
              </span>

              <button
                onClick={() =>
                  setQuantity((q) => Math.min(product.stock, q + 1))
                }
                disabled={quantity >= product.stock}
                className="p-3 transition hover:text-luxury-gold disabled:opacity-30"
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Add to bag */}
          <button
            onClick={addToBag}
            disabled={product.stock < 1}
            className="mt-8 flex w-full items-center justify-center gap-3 border border-luxury-gold bg-luxury-gold px-8 py-5 text-xs font-semibold tracking-[0.2em] text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold disabled:cursor-not-allowed disabled:opacity-40"
          >
            {added ? <Check size={19} /> : <ShoppingBag size={19} />}
            {added ? "ADDED TO BAG" : "ADD TO BAG"}
          </button>

          {/* Trust information */}
          <div className="mt-8 grid gap-5 border-t border-luxury-border pt-7 sm:grid-cols-2">

            <div className="flex items-center gap-3">
              <Truck className="shrink-0 text-luxury-gold" size={21} />
              <span className="text-xs leading-6 text-luxury-muted">
                Delivery information available at checkout
              </span>
            </div>

            <div className="flex items-center gap-3">
              <ShieldCheck className="shrink-0 text-luxury-gold" size={21} />
              <span className="text-xs leading-6 text-luxury-muted">
                Carefully selected jewelry
              </span>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}