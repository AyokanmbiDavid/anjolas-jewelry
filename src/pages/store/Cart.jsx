
import { Link } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2, Tag
} from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import { useCart } from "../../context/CartContext";

const money = (amount) => new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0
}).format(Number(amount) || 0);

const getSavings = (product) => {
  const originalPrice = Number(product.compareAtPrice);
  const currentPrice = Number(product.price);
  return originalPrice > currentPrice ? originalPrice - currentPrice : 0;
};

export default function Cart() {
  const { products, loadingProducts } = useProducts();
  const { cart, updateQuantity, removeFromCart, cartCount, cartLoading } = useCart();

  const cartItems = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return product ? { ...product, quantity: item.quantity } : null;
  }).filter(Boolean);

  const subtotal = cartItems.reduce((total, item) => total + Number(item.price) * item.quantity, 0);
  const totalSavings = cartItems.reduce((total, item) => total + getSavings(item) * item.quantity, 0);
  const originalSubtotal = subtotal + totalSavings;

  const hasStockIssues = cartItems.some((item) =>
    Number(item.stock) < 1 || item.quantity > Number(item.stock)
  );

  if (cartLoading || loadingProducts) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-luxury-bg text-luxury-gold">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin border-2 border-luxury-gold/20 border-t-luxury-gold" />
          <p className="mt-4 text-xs uppercase tracking-[0.25em]">Loading your bag...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-luxury-bg px-5 pb-20 pt-10 text-luxury-cream sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <Link to="/shop" className="inline-flex items-center gap-3 text-xs uppercase tracking-widest text-luxury-muted transition hover:text-luxury-gold">
          <ArrowLeft size={17} /> Continue shopping
        </Link>

        <div className="mb-10 mt-10 border-b border-luxury-border pb-7">
          <p className="text-xs uppercase tracking-[0.3em] text-luxury-gold">Your selection</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl">Shopping Bag</h1>
          <p className="mt-3 text-sm text-luxury-muted">
            {cartCount} {cartCount === 1 ? "item" : "items"} in your bag
          </p>
        </div>

        {cartItems.length === 0 ? (
          <div className="border border-luxury-border bg-luxury-card px-6 py-20 text-center">
            <ShoppingBag size={42} className="mx-auto text-luxury-gold" strokeWidth={1} />
            <h2 className="mt-6 font-display text-2xl">Your bag is waiting</h2>
            <p className="mt-3 text-sm text-luxury-muted">Discover something beautiful from our collection.</p>
            <Link to="/shop" className="mt-8 inline-flex items-center gap-3 border border-luxury-gold bg-luxury-gold px-7 py-4 text-xs font-semibold tracking-widest text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold">
              EXPLORE COLLECTION <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-[1fr_360px]">
            <div className="space-y-0">
              {cartItems.map((item) => {
                const savings = getSavings(item);
                const stock = Number(item.stock) || 0;
                const stockIssue = stock < 1 || item.quantity > stock;

                return (
                  <div key={item.id} className="grid grid-cols-[100px_1fr] gap-5 border-b border-luxury-border py-6 sm:grid-cols-[130px_1fr_auto]">
                    <Link to={`/product/${item.slug}`}>
                      <img src={item.image || item.images?.[0] || ""} alt={item.name} className="aspect-[4/5] w-full object-cover" />
                    </Link>

                    <div className="flex flex-col justify-center">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-luxury-gold">{item.category}</p>
                      <Link to={`/product/${item.slug}`} className="mt-2 font-display text-lg transition hover:text-luxury-gold">{item.name}</Link>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                        <span className="text-luxury-gold">{money(item.price)}</span>
                        {savings > 0 && <span className="text-xs text-luxury-muted line-through">{money(item.compareAtPrice)}</span>}
                      </div>

                      {savings > 0 && <p className="mt-1 text-xs text-green-400">You save {money(savings * item.quantity)}</p>}

                      {stockIssue && (
                        <p className="mt-2 text-xs text-red-400">
                          {stock < 1 ? "This item is out of stock." : `Only ${stock} available. Please update the quantity.`}
                        </p>
                      )}

                      <div className="mt-4 flex w-fit items-center border border-luxury-border">
                        <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1, stock)} disabled={item.quantity <= 1} className="p-2 hover:text-luxury-gold disabled:opacity-30" aria-label="Decrease quantity">
                          <Minus size={14} />
                        </button>
                        <span className="min-w-9 text-center text-xs">{item.quantity}</span>
                        <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1, stock)} disabled={item.quantity >= stock} className="p-2 hover:text-luxury-gold disabled:opacity-30" aria-label="Increase quantity">
                          <Plus size={14} />
                        </button>
                      </div>

                      <button type="button" onClick={() => removeFromCart(item.id)} className="mt-4 flex w-fit items-center gap-2 text-[10px] uppercase tracking-widest text-luxury-muted transition hover:text-red-400 sm:hidden">
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>

                    <div className="hidden flex-col items-end justify-center gap-5 sm:flex">
                      <div className="text-right">
                        <p className="text-sm text-luxury-gold">{money(item.price * item.quantity)}</p>
                        {savings > 0 && <p className="mt-1 text-xs text-luxury-muted line-through">{money(item.compareAtPrice * item.quantity)}</p>}
                      </div>
                      <button type="button" onClick={() => removeFromCart(item.id)} className="text-luxury-muted transition hover:text-red-400" aria-label={`Remove ${item.name}`}>
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <aside className="h-fit border border-luxury-border bg-luxury-card p-6 sm:p-8">
              <h2 className="font-display text-2xl">Order Summary</h2>

              <div className="mt-7 space-y-5 border-b border-luxury-border pb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-luxury-muted">Original price</span>
                  <span>{money(originalSubtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-luxury-muted">Subtotal</span>
                  <span>{money(subtotal)}</span>
                </div>

                {totalSavings > 0 && (
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2 text-green-400"><Tag size={15} /> You saved</span>
                    <span className="font-semibold text-green-400">-{money(totalSavings)}</span>
                  </div>
                )}

                <div className="flex justify-between text-sm">
                  <span className="text-luxury-muted">Delivery</span>
                  <span className="text-xs text-luxury-muted">Calculated at checkout</span>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <span className="text-sm uppercase tracking-widest">Total</span>
                <span className="font-display text-2xl text-luxury-gold">{money(subtotal)}</span>
              </div>

              {totalSavings > 0 && (
                <p className="mt-4 border border-green-400/30 bg-green-400/5 p-3 text-center text-xs text-green-400">
                  You're getting {money(totalSavings)} off your order!
                </p>
              )}

              {hasStockIssues && (
                <p className="mt-4 border border-red-400/30 p-3 text-xs leading-6 text-red-400">
                  Please fix the unavailable items or quantities before checkout.
                </p>
              )}

              {hasStockIssues ? (
                <div className="mt-8 flex w-full cursor-not-allowed items-center justify-center gap-3 border border-luxury-border px-5 py-5 text-xs font-semibold tracking-widest text-luxury-muted">
                  UPDATE YOUR BAG TO CONTINUE
                </div>
              ) : (
                <Link to="/checkout" className="mt-8 flex w-full items-center justify-center gap-3 border border-luxury-gold bg-luxury-gold px-5 py-5 text-xs font-semibold tracking-widest text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold">
                  PROCEED TO CHECKOUT <ArrowRight size={16} />
                </Link>
              )}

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
