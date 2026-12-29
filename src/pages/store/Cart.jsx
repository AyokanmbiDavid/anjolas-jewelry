import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Tag,
  X,
  Eye,
  Package
} from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import { useCart } from "../../context/CartContext";

const money = (amount) =>
  new Intl.NumberFormat("en-NG", {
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
  const {
    cart,
    updateQuantity,
    removeFromCart,
    cartCount,
    cartLoading
  } = useCart();

  const [selectedItem, setSelectedItem] = useState(null);

  const cartItems = cart
    .map((item) => {
      const product = products.find((entry) => entry.id === item.productId);
      return product ? { ...product, quantity: item.quantity } : null;
    })
    .filter(Boolean);

  const subtotal = cartItems.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );

  const totalSavings = cartItems.reduce(
    (total, item) => total + getSavings(item) * item.quantity,
    0
  );

  const originalSubtotal = subtotal + totalSavings;

  const hasStockIssues = cartItems.some(
    (item) => Number(item.stock) < 1 || item.quantity > Number(item.stock)
  );

  const selectedStock = Number(selectedItem?.stock) || 0;

  const handleQuantity = async (item, quantity) => {
    await updateQuantity(item.id, quantity, Number(item.stock) || 0);

    setSelectedItem((current) =>
      current?.id === item.id ? { ...current, quantity } : current
    );
  };

  const handleRemove = async (item) => {
    await removeFromCart(item.id);
    setSelectedItem(null);
  };

  if (cartLoading || loadingProducts) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-luxury-bg text-luxury-gold">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin border-2 border-luxury-gold/20 border-t-luxury-gold" />
          <p className="mt-4 text-xs uppercase tracking-widest">
            Loading your bag...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-luxury-bg px-4 pb-16 pt-7 text-luxury-cream sm:px-7 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-xs text-luxury-muted transition hover:text-luxury-gold"
        >
          <ArrowLeft size={15} />
          Continue shopping
        </Link>

        <div className="mb-7 mt-7 border-b border-luxury-border pb-5">
          <p className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold">
            Your selection
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl">
            Shopping Bag
          </h1>
          <p className="mt-2 text-xs text-luxury-muted">
            {cartCount} {cartCount === 1 ? "item" : "items"} in your bag
          </p>
        </div>

        {cartItems.length === 0 ? (
          <div className="border border-luxury-border bg-luxury-card px-5 py-16 text-center">
            <ShoppingBag
              size={36}
              className="mx-auto text-luxury-gold"
              strokeWidth={1.3}
            />
            <h2 className="mt-4 font-display text-xl">Your bag is waiting</h2>
            <p className="mt-2 text-xs text-luxury-muted">
              Discover something beautiful from our collection.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 border border-luxury-gold bg-luxury-gold px-5 py-3 text-[10px] font-semibold tracking-widest text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold"
            >
              EXPLORE COLLECTION <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-7 lg:grid-cols-[1fr_310px]">
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-widest">
                  Bag items
                </h2>
                <span className="text-[10px] text-luxury-muted">
                  {cartItems.length} products
                </span>
              </div>

              <div className="divide-y divide-luxury-border border-y border-luxury-border">
                {cartItems.map((item) => {
                  const savings = getSavings(item);
                  const stock = Number(item.stock) || 0;
                  const stockIssue =
                    stock < 1 || item.quantity > stock;

                  return (
                    <div
                      key={item.id}
                      className="flex gap-3 py-4 sm:gap-4"
                    >
                      <Link
                        to={`/product/${item.slug}`}
                        className="h-24 w-20 shrink-0 overflow-hidden bg-luxury-card sm:h-28 sm:w-24"
                      >
                        <img
                          src={item.image || item.images?.[0] || ""}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <p className="text-[9px] uppercase tracking-widest text-luxury-gold">
                          {item.category}
                        </p>

                        <Link
                          to={`/product/${item.slug}`}
                          className="mt-1 block truncate font-display text-sm transition hover:text-luxury-gold sm:text-base"
                        >
                          {item.name}
                        </Link>

                        <p className="mt-1 text-xs text-luxury-gold">
                          {money(item.price)}
                          {savings > 0 && (
                            <span className="ml-2 text-[10px] text-luxury-muted line-through">
                              {money(item.compareAtPrice)}
                            </span>
                          )}
                        </p>

                        <p className="mt-1 text-[10px] text-luxury-muted">
                          Quantity: {item.quantity}
                        </p>

                        {stockIssue && (
                          <p className="mt-1 text-[10px] text-red-400">
                            {stock < 1
                              ? "Out of stock"
                              : `Only ${stock} available`}
                          </p>
                        )}

                        <button
                          type="button"
                          onClick={() => setSelectedItem(item)}
                          className="mt-3 inline-flex items-center gap-1.5 border border-luxury-border px-3 py-2 text-[9px] font-semibold uppercase tracking-widest text-luxury-cream transition hover:border-luxury-gold hover:text-luxury-gold"
                        >
                          <Eye size={12} />
                          View
                        </button>
                      </div>

                      <div className="hidden shrink-0 text-right sm:block">
                        <p className="text-xs text-luxury-gold">
                          {money(Number(item.price) * item.quantity)}
                        </p>
                        {savings > 0 && (
                          <p className="mt-1 text-[10px] text-luxury-muted line-through">
                            {money(
                              Number(item.compareAtPrice) * item.quantity
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <aside className="border border-luxury-border bg-luxury-card p-5 sm:p-6">
              <h2 className="font-display text-xl">Order Summary</h2>

              <div className="mt-5 space-y-4 border-b border-luxury-border pb-5 text-xs">
                <div className="flex justify-between gap-3">
                  <span className="text-luxury-muted">Original price</span>
                  <span>{money(originalSubtotal)}</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-luxury-muted">Subtotal</span>
                  <span>{money(subtotal)}</span>
                </div>

                {totalSavings > 0 && (
                  <div className="flex justify-between gap-3 text-green-400">
                    <span className="flex items-center gap-1.5">
                      <Tag size={13} />
                      You saved
                    </span>
                    <span>-{money(totalSavings)}</span>
                  </div>
                )}

                <div className="flex justify-between gap-3">
                  <span className="text-luxury-muted">Delivery</span>
                  <span className="text-[10px] text-luxury-muted">
                    Calculated at checkout
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <span className="text-xs uppercase tracking-widest">
                  Total
                </span>
                <span className="font-display text-xl text-luxury-gold">
                  {money(subtotal)}
                </span>
              </div>

              {totalSavings > 0 && (
                <p className="mt-4 border border-green-400/20 bg-green-400/5 p-3 text-center text-[10px] text-green-400">
                  You're getting {money(totalSavings)} off your order!
                </p>
              )}

              {hasStockIssues && (
                <p className="mt-4 border border-red-400/30 p-3 text-[10px] leading-5 text-red-400">
                  Please fix unavailable items or quantities before checkout.
                </p>
              )}

              {hasStockIssues ? (
                <div className="mt-6 flex cursor-not-allowed items-center justify-center border border-luxury-border px-4 py-4 text-[10px] font-semibold tracking-widest text-luxury-muted">
                  UPDATE YOUR BAG TO CONTINUE
                </div>
              ) : (
                <Link
                  to="/checkout"
                  className="mt-6 flex w-full items-center justify-center gap-2 border border-luxury-gold bg-luxury-gold px-4 py-4 text-[10px] font-semibold tracking-widest text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold"
                >
                  PROCEED TO CHECKOUT
                  <ArrowRight size={14} />
                </Link>
              )}

              <p className="mt-3 text-center text-[10px] leading-5 text-luxury-muted">
                Delivery charges will be confirmed during checkout.
              </p>
            </aside>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedItem && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto border border-luxury-border bg-luxury-card"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-luxury-border bg-luxury-card px-4 py-3">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-luxury-gold">
                  Bag item details
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="p-1 text-luxury-muted transition hover:text-luxury-gold"
                  aria-label="Close details"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="p-4 sm:p-5">
                <div className="grid grid-cols-[115px_1fr] gap-4">
                  <img
                    src={
                      selectedItem.image ||
                      selectedItem.images?.[0] ||
                      ""
                    }
                    alt={selectedItem.name}
                    className="aspect-[4/5] w-full bg-luxury-bg object-cover"
                  />

                  <div className="min-w-0">
                    <p className="text-[9px] uppercase tracking-widest text-luxury-gold">
                      {selectedItem.category}
                    </p>
                    <h3 className="mt-2 font-display text-lg">
                      {selectedItem.name}
                    </h3>
                    <p className="mt-2 text-sm text-luxury-gold">
                      {money(selectedItem.price)}
                    </p>
                    {getSavings(selectedItem) > 0 && (
                      <p className="mt-1 text-[10px] text-luxury-muted line-through">
                        {money(selectedItem.compareAtPrice)}
                      </p>
                    )}
                    <p className="mt-3 text-[10px] text-luxury-muted">
                      {selectedStock > 0
                        ? `${selectedStock} available`
                        : "Currently out of stock"}
                    </p>
                  </div>
                </div>

                {selectedItem.description && (
                  <div className="mt-5 border-t border-luxury-border pt-4">
                    <p className="text-[9px] uppercase tracking-widest text-luxury-gold">
                      Description
                    </p>
                    <p className="mt-2 whitespace-pre-line text-xs leading-6 text-luxury-muted">
                      {selectedItem.description}
                    </p>
                  </div>
                )}

                <div className="mt-5 border-t border-luxury-border pt-4">
                  <p className="text-[9px] uppercase tracking-widest text-luxury-gold">
                    Quantity
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="flex items-center border border-luxury-border">
                      <button
                        type="button"
                        onClick={() =>
                          handleQuantity(
                            selectedItem,
                            selectedItem.quantity - 1
                          )
                        }
                        disabled={selectedItem.quantity <= 1}
                        className="p-3 text-luxury-muted transition hover:text-luxury-gold disabled:opacity-30"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>

                      <span className="min-w-8 text-center text-xs">
                        {selectedItem.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          handleQuantity(
                            selectedItem,
                            selectedItem.quantity + 1
                          )
                        }
                        disabled={selectedItem.quantity >= selectedStock}
                        className="p-3 text-luxury-muted transition hover:text-luxury-gold disabled:opacity-30"
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <p className="text-right text-sm text-luxury-gold">
                      {money(
                        Number(selectedItem.price) *
                          selectedItem.quantity
                      )}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-luxury-border pt-4">
                  <button
                    type="button"
                    onClick={() => handleRemove(selectedItem)}
                    className="flex items-center justify-center gap-2 border border-red-400/30 px-3 py-3 text-[9px] font-semibold uppercase tracking-widest text-red-400 transition hover:bg-red-400/10"
                  >
                    <Trash2 size={13} />
                    Remove
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    className="border border-luxury-gold bg-luxury-gold px-3 py-3 text-[9px] font-semibold uppercase tracking-widest text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold"
                  >
                    Done
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}