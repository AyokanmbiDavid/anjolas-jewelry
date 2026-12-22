
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import {
  getWishlist,
  removeFromWishlist,
} from "../../utils/wishlist";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);

export default function Wishlist() {
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    setWishlist(getWishlist());
  }, []);

  const handleRemove = (productId) => {
    const updated = removeFromWishlist(productId);
    setWishlist(updated);
  };

  const handleAddToCart = (product) => {
    const cart = JSON.parse(
      localStorage.getItem("anjola-cart") || "[]"
    );

    const existingItem = cart.find(
      (item) => item.productId === product.id
    );

    let updatedCart;

    if (existingItem) {
      updatedCart = cart.map((item) =>
        item.productId === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      updatedCart = [
        ...cart,
        {
          productId: product.id,
          quantity: 1,
        },
      ];
    }

    localStorage.setItem(
      "anjola-cart",
      JSON.stringify(updatedCart)
    );
  };

  return (
    <main className="min-h-screen bg-luxury-bg px-4 py-12 text-luxury-cream sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-12 border-b border-luxury-border pb-8">
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-luxury-gold">
            Your personal collection
          </p>

          <h1 className="font-serif text-4xl sm:text-5xl">
            My Wishlist
          </h1>

          <p className="mt-4 text-sm text-luxury-muted">
            Keep the pieces you love close.
          </p>
        </div>

        {wishlist.length === 0 ? (
          /* Empty Wishlist */
          <div className="flex min-h-[400px] flex-col items-center justify-center border border-luxury-border px-6 text-center">
            <Heart
              size={42}
              strokeWidth={1}
              className="mb-6 text-luxury-gold"
            />

            <h2 className="font-serif text-2xl">
              Your wishlist is empty
            </h2>

            <p className="mt-3 max-w-sm text-sm leading-6 text-luxury-muted">
              You haven't saved any pieces yet.
              Explore our collection and save the
              jewellery you love.
            </p>

            <Link
              to="/shop"
              className="mt-8 inline-flex items-center gap-3 bg-luxury-gold px-8 py-4 text-xs font-semibold uppercase tracking-widest text-luxury-bg transition hover:bg-luxury-goldLight"
            >
              Explore Collection
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8 flex items-center justify-between">
              <p className="text-sm text-luxury-muted">
                {wishlist.length} saved{" "}
                {wishlist.length === 1 ? "piece" : "pieces"}
              </p>

              <button
                onClick={() => {
                  localStorage.removeItem("anjola-wishlist");
                  setWishlist([]);
                }}
                className="text-xs uppercase tracking-widest text-luxury-muted transition hover:text-luxury-gold"
              >
                Clear wishlist
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
              {wishlist.map((product) => (
                <div
                  key={product.id}
                  className="group border border-luxury-border bg-luxury-card"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-luxury-surface">
                    <Link to={`/product/${product.slug}`}>
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    </Link>

                    <button
                      onClick={() => handleRemove(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center border border-luxury-border bg-luxury-bg text-luxury-cream transition hover:border-luxury-gold hover:text-luxury-gold"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="p-3 sm:p-4">
                    <p className="mb-2 text-[10px] uppercase tracking-widest text-luxury-muted">
                      {product.category}
                    </p>

                    <Link to={`/product/${product.slug}`}>
                      <h3 className="line-clamp-2 font-serif text-sm transition hover:text-luxury-gold sm:text-base">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="mt-3 text-sm text-luxury-gold">
                      {formatPrice(product.price)}
                    </p>

                    <button
                      onClick={() => handleAddToCart(product)}
                      className="mt-5 flex w-full items-center justify-center gap-2 border border-luxury-gold px-2 py-3 text-[10px] font-semibold uppercase tracking-widest text-luxury-gold transition hover:bg-luxury-gold hover:text-luxury-bg sm:text-xs"
                    >
                      <ShoppingBag size={15} />
                      Add to Bag
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
