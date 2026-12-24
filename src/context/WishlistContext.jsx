
import { createContext, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, AlertCircle, X } from "lucide-react";
import { useAuth } from "./AuthContext";
import {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
  clearWishlistItems,
} from "../services/wishlistService";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loadingWishlist, setLoadingWishlist] = useState(true);
  const [toast, setToast] = useState(null);
  const [busyProducts, setBusyProducts] = useState([]);

  const notify = (type, message) => setToast({ type, message });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    let mounted = true;

    const loadWishlist = async () => {
      if (authLoading) return;

      if (!user) {
        setWishlist([]);
        setLoadingWishlist(false);
        return;
      }

      setLoadingWishlist(true);

      try {
        const result = await getWishlist(user.id);
        if (mounted) setWishlist(result);
      } catch (error) {
        console.error("Could not load wishlist:", error.message);
        if (mounted) {
          setWishlist([]);
          notify("error", "Could not load your wishlist.");
        }
      } finally {
        if (mounted) setLoadingWishlist(false);
      }
    };

    loadWishlist();

    return () => {
      mounted = false;
    };
  }, [user?.id, authLoading]);

  const addToWishlist = async (product) => {
    if (!user) {
      notify("error", "Please sign in to save products.");
      return false;
    }

    if (!product?.id) {
      notify("error", "Invalid product.");
      return false;
    }

    if (wishlist.some((item) => item.id === product.id)) {
      notify("success", "This product is already in your wishlist.");
      return true;
    }

    if (busyProducts.includes(product.id)) return false;

    setBusyProducts((current) => [...current, product.id]);

    try {
      await addWishlistItem(user.id, product.id);
      setWishlist((current) => [product, ...current]);
      notify("success", "Added to your wishlist.");
      return true;
    } catch (error) {
      console.error("Could not add wishlist item:", error.message);
      notify("error", "Could not add this product to your wishlist.");
      return false;
    } finally {
      setBusyProducts((current) => current.filter((id) => id !== product.id));
    }
  };

  const removeFromWishlist = async (productId) => {
    if (!user || !productId) return false;

    if (busyProducts.includes(productId)) return false;

    setBusyProducts((current) => [...current, productId]);

    try {
      await removeWishlistItem(user.id, productId);
      setWishlist((current) => current.filter((item) => item.id !== productId));
      notify("success", "Removed from your wishlist.");
      return true;
    } catch (error) {
      console.error("Could not remove wishlist item:", error.message);
      notify("error", "Could not remove this product.");
      return false;
    } finally {
      setBusyProducts((current) => current.filter((id) => id !== productId));
    }
  };

  const toggleWishlist = async (product) => {
    const exists = wishlist.some((item) => item.id === product?.id);
    return exists
      ? removeFromWishlist(product.id)
      : addToWishlist(product);
  };

  const clearWishlist = async () => {
    if (!user || wishlist.length === 0) return false;

    try {
      await clearWishlistItems(user.id);
      setWishlist([]);
      notify("success", "Your wishlist has been cleared.");
      return true;
    } catch (error) {
      console.error("Could not clear wishlist:", error.message);
      notify("error", "Could not clear your wishlist.");
      return false;
    }
  };

  const isInWishlist = (productId) =>
    wishlist.some((item) => item.id === productId);

  const value = {
    wishlist,
    loadingWishlist,
    busyProducts,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    clearWishlist,
    isInWishlist,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-5 right-5 z-[100] flex max-w-sm items-center gap-3 border border-luxury-border bg-luxury-card px-5 py-4 shadow-2xl"
          >
            {toast.type === "success" ? (
              <CheckCircle size={19} className="shrink-0 text-luxury-gold" />
            ) : (
              <AlertCircle size={19} className="shrink-0 text-red-400" />
            )}
            <p className="flex-1 text-sm text-luxury-cream">{toast.message}</p>
            <button onClick={() => setToast(null)} aria-label="Close notification">
              <X size={16} className="text-luxury-muted hover:text-luxury-cream" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used inside WishlistProvider");
  return context;
}
