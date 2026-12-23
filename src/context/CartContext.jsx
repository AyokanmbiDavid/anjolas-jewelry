
import { createContext, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, AlertCircle, X } from "lucide-react";

const CartContext = createContext(null);
const CART_KEY = "anjola-cart";

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(savedCart) ? savedCart : [];
    } catch (error) {
      console.error("Could not load cart:", error);
      return [];
    }
  });

  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error("Could not save cart:", error);
      setToast({ type: "error", message: "Could not save your cart." });
    }
  }, [cart]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = (type, message) => setToast({ type, message });

  const addToCart = (product, quantity = 1) => {
    if (!product?.id) {
      notify("error", "This product could not be added.");
      return;
    }

    const stock = Number(product.stock) || 0;
    const requestedQuantity = Math.max(1, Number(quantity) || 1);

    if (stock < 1) {
      notify("error", "This product is currently out of stock.");
      return;
    }

    setCart((current) => {
      const existing = current.find((item) => item.productId === product.id);
      const currentQuantity = existing?.quantity || 0;
      const nextQuantity = Math.min(currentQuantity + requestedQuantity, stock);

      if (nextQuantity <= currentQuantity) {
        notify("error", "You have reached the available stock limit.");
        return current;
      }

      if (existing) {
        return current.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: nextQuantity }
            : item
        );
      }

      return [...current, { productId: product.id, quantity: Math.min(requestedQuantity, stock) }];
    });

    notify("success", `${product.name} added to your bag.`);
  };

  const updateQuantity = (productId, quantity, stock) => {
    const nextQuantity = Math.max(0, Number(quantity) || 0);
    const maxStock = Math.max(0, Number(stock) || 0);

    if (nextQuantity > maxStock) {
      notify("error", "You have reached the available stock limit.");
    }

    setCart((current) =>
      current
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(nextQuantity, maxStock) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCart((current) => current.filter((item) => item.productId !== productId));
    notify("success", "Item removed from your bag.");
  };

  const clearCart = () => {
    setCart([]);
    notify("success", "Your bag has been cleared.");
  };

  const cartCount = cart.reduce((total, item) => total + (Number(item.quantity) || 0), 0);

  const cartSubtotal = (products = []) =>
    cart.reduce((total, item) => {
      const product = products.find((product) => product.id === item.productId);
      return total + (product ? Number(product.price) * item.quantity : 0);
    }, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: 20 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: -20, x: 20 }}
            transition={{ duration: 0.25 }}
            className={`fixed right-4 top-4 z-[200] flex max-w-[calc(100vw-2rem)] items-center gap-3 border bg-luxury-card px-4 py-4 shadow-xl sm:right-6 sm:top-6 ${
              toast.type === "success" ? "border-luxury-gold/50" : "border-red-400/50"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle size={19} className="shrink-0 text-luxury-gold" />
            ) : (
              <AlertCircle size={19} className="shrink-0 text-red-400" />
            )}
            <p className="text-xs text-luxury-cream">{toast.message}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="ml-2 text-luxury-muted hover:text-luxury-cream"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
