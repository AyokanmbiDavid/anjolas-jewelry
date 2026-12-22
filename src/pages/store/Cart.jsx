import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import products from "../../data/products";

const money = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

export default function Cart() {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("anjola-cart") || "[]");
    } catch {
      return [];
    }
  });

  const cartItems = cart
    .map((item) => {
      const product = products.find(
        (product) => product.id === item.productId
      );

      return product ? { ...product, quantity: item.quantity } : null;
    })
    .filter(Boolean);

  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  useEffect(() => {
    localStorage.setItem("anjola-cart", JSON.stringify(cart));
  }, [cart]);

  const updateQuantity = (productId, amount) => {
    setCart((current) =>
      current
        .map((item) =>
          item.productId === productId
            ? {
                ...item,
                quantity: Math.max(
                  0,
                  Math.min(
                    amount,
                    products.find((p) => p.id === productId)?.stock || 0
                  )
                ),
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (productId) => {
    setCart((current) =>
      current.filter((item) => item.productId !== productId)
    );
  };

  return (
    <main className="min-h-screen bg-luxury-bg px-5 pb-20 pt-10 text-luxury-cream sm:px-8 lg:px-12">

      <div className="mx-auto max-w-6xl">

        <Link
          to="/shop"
          className="inline-flex items-center gap-3 text-xs uppercase tracking-widest text-luxury-muted transition hover:text-luxury-gold"
        >
          <ArrowLeft size={17} />
          Continue shopping
        </Link>

        <div className="mb-10 mt-10 border-b border-luxury-border pb-7">
          <p className="text-xs uppercase tracking-[0.3em] text-luxury-gold">
            Your selection
          </p>

          <h1 className="mt-3 font-display text-4xl sm:text-5xl">
            Shopping Bag
          </h1>

          <p className="mt-3 text-sm text-luxury-muted">
            {cartItems.length} {cartItems.length === 1 ? "item" : "items"} in your bag
          </p>
        </div>

        {cartItems.length === 0 ? (
          <div className="border border-luxury-border bg-luxury-card px-6 py-20 text-center">
            <ShoppingBag
              size={42}
              className="mx-auto text-luxury-gold"
              strokeWidth={1}
            />

            <h2 className="mt-6 font-display text-2xl">
              Your bag is waiting
            </h2>

            <p className="mt-3 text-sm text-luxury-muted">
              Discover something beautiful from our collection.
            </p>

            <Link
              to="/shop"
              className="mt-8 inline-flex items-center gap-3 border border-luxury-gold bg-luxury-gold px-7 py-4 text-xs font-semibold tracking-widest text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold"
            >
              EXPLORE COLLECTION
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-[1fr_360px]">

            {/* Cart items */}
            <div className="space-y-0">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-[100px_1fr] gap-5 border-b border-luxury-border py-6 sm:grid-cols-[130px_1fr_auto]"
                >
                  <Link to={`/product/${item.slug}`}>
                    <img
                      src={item.image}
                      alt={item.name}
                      className="aspect-[4/5] w-full object-cover"
                    />
                  </Link>

                  <div className="flex flex-col justify-center">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-luxury-gold">
                      {item.category}
                    </p>

                    <Link
                      to={`/product/${item.slug}`}
                      className="mt-2 font-display text-lg transition hover:text-luxury-gold"
                    >
                      {item.name}
                    </Link>

                    <p className="mt-2 text-sm text-luxury-muted">
                      {money(item.price)}
                    </p>

                    <div className="mt-4 flex w-fit items-center border border-luxury-border">
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        className="p-2 hover:text-luxury-gold"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>

                      <span className="min-w-9 text-center text-xs">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        disabled={item.quantity >= item.stock}
                        className="p-2 hover:text-luxury-gold disabled:opacity-30"
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="mt-4 flex w-fit items-center gap-2 text-[10px] uppercase tracking-widest text-luxury-muted transition hover:text-red-400 sm:hidden"
                    >
                      <Trash2 size={13} />
                      Remove
                    </button>
                  </div>

                  <div className="hidden flex-col items-end justify-center gap-5 sm:flex">
                    <p className="text-sm text-luxury-gold">
                      {money(item.price * item.quantity)}
                    </p>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-luxury-muted transition hover:text-red-400"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order summary */}
            <aside className="h-fit border border-luxury-border bg-luxury-card p-6 sm:p-8">
              <h2 className="font-display text-2xl">
                Order Summary
              </h2>

              <div className="mt-7 space-y-5 border-b border-luxury-border pb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-luxury-muted">Subtotal</span>
                  <span>{money(subtotal)}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-luxury-muted">Delivery</span>
                  <span className="text-luxury-muted">
                    Calculated at checkout
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <span className="text-sm uppercase tracking-widest">
                  Total
                </span>

                <span className="font-display text-2xl text-luxury-gold">
                  {money(subtotal)}
                </span>
              </div>

              <Link
  to="/checkout"
  className="mt-8 flex w-full items-center justify-center gap-3 border border-luxury-gold bg-luxury-gold px-5 py-5 text-xs font-semibold tracking-widest text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold"
>
  PROCEED TO CHECKOUT
  <ArrowRight size={16} />
</Link>
              <p className="mt-4 text-center text-xs leading-6 text-luxury-muted">
                Delivery charges will be confirmed during checkout.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}