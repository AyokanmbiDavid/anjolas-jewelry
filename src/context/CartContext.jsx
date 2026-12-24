
import { createContext, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, AlertCircle, X } from "lucide-react";
import { useAuth } from "./AuthContext";
import {
  getCartItems,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCartItems
} from "../services/cartService";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState([]);
  const [cartLoading, setCartLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const notify = (type, message) => setToast({ type, message });

  useEffect(() => {
    if (authLoading) return;

    let mounted = true;

    const loadCart = async () => {
      setCartLoading(true);

      if (!user) {
        if (mounted) {
          setCart([]);
          setCartLoading(false);
        }
        return;
      }

      try {
        const items = await getCartItems(user.id);
        if (mounted) setCart(items);
      } catch (error) {
        console.error("Could not load cart:", error.message);
        if (mounted) notify("error", "Could not load your shopping bag.");
      } finally {
        if (mounted) setCartLoading(false);
      }
    };

    loadCart();
    return () => { mounted = false; };
  }, [user?.id, authLoading]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const addToCart = async (product, quantity = 1) => {
    if (!user) {
      notify("error", "Please sign in to add items to your bag.");
      return;
    }

    if (!product?.id) {
      notify("error", "This product could not be added.");
      return;
    }

    const stock = Number(product.stock) || 0;
    const requested = Math.max(1, Number(quantity) || 1);

    if (stock < 1) {
      notify("error", "This product is currently out of stock.");
      return;
    }

    try {
      const nextQuantity = await addCartItem(user.id, product.id, requested, stock);
      setCart((current) => {
        const exists = current.some((item) => item.productId === product.id);
        return exists
          ? current.map((item) => item.productId === product.id ? { ...item, quantity: nextQuantity } : item)
          : [...current, { productId: product.id, quantity: nextQuantity }];
      });
      notify("success", `${product.name} added to your bag.`);
    } catch (error) {
      notify("error", error.message || "Could not add this item.");
    }
  };

  const updateQuantity = async (productId, quantity, stock) => {
    if (!user) return;

    const nextQuantity = Math.max(0, Number(quantity) || 0);
    const maxStock = Math.max(0, Number(stock) || 0);

    if (nextQuantity > maxStock) {
      notify("error", "You have reached the available stock limit.");
      return;
    }

    try {
      await updateCartItem(user.id, productId, nextQuantity, maxStock);
      setCart((current) => nextQuantity === 0
        ? current.filter((item) => item.productId !== productId)
        : current.map((item) => item.productId === productId ? { ...item, quantity: nextQuantity } : item)
      );
    } catch (error) {
      notify("error", error.message || "Could not update quantity.");
    }
  };

  const removeFromCart = async (productId) => {
    if (!user) return;

    try {
      await removeCartItem(user.id, productId);
      setCart((current) => current.filter((item) => item.productId !== productId));
      notify("success", "Item removed from your bag.");
    } catch (error) {
      notify("error", error.message || "Could not remove this item.");
    }
  };

  const clearCart = async () => {
    if (!user) return;

    try {
      await clearCartItems(user.id);
      setCart([]);
      notify("success", "Your bag has been cleared.");
    } catch (error) {
      notify("error", error.message || "Could not clear your bag.");
    }
  };

  const cartCount = cart.reduce((total, item) => total + (Number(item.quantity) || 0), 0);

  const cartSubtotal = (products = []) => cart.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return total + (product ? Number(product.price) * item.quantity : 0);
  }, 0);

  return (
    <CartContext.Provider value={{
      cart,
      cartCount,
      cartLoading,
      cartSubtotal,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart
    }}>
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
            {toast.type === "success"
              ? <CheckCircle size={19} className="shrink-0 text-luxury-gold" />
              : <AlertCircle size={19} className="shrink-0 text-red-400" />}
            <p className="text-xs text-luxury-cream">{toast.message}</p>
            <button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification" className="ml-2 text-luxury-muted hover:text-luxury-cream">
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
