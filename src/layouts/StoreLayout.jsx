
import { useEffect, useState } from "react";
import { Menu, ShoppingBag, LogOut } from "lucide-react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import CustomerSidebar from "../components/navigation/CustomerSidebar";
import { useCart } from "../context/CartContext";

export default function StoreLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const { cartCount } = useCart();

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleLogout = () => {
    setToast({ type: "success", message: "Logout will be available when authentication is connected." });
  };

  return (
    <div className="min-h-screen bg-luxury-bg text-luxury-cream">
      <CustomerSidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed right-4 top-4 z-[120] flex max-w-sm items-center gap-3 border border-luxury-gold/30 bg-luxury-surface p-4 shadow-xl"
          >
            <LogOut size={19} className="shrink-0 text-luxury-gold" />
            <p className="flex-1 text-sm">{toast.message}</p>
            <button onClick={() => setToast(null)} aria-label="Close notification">
              <span className="text-luxury-muted">×</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MOBILE HEADER */}
      <header className="sticky top-0 z-[80] flex h-[65px] items-center justify-between border-b border-luxury-border bg-luxury-surface px-5 lg:hidden">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open navigation"
          className="text-luxury-cream transition hover:text-luxury-gold"
        >
          <Menu size={24} />
        </button>

        <Link to="/" className="font-display text-sm tracking-[1.5px] text-luxury-gold">
          ANJOLA'S <span className="text-[10px] text-luxury-cream">JEWELRY</span>
        </Link>

        <Link
          to="/cart"
          aria-label={`Shopping cart, ${cartCount} items`}
          className="relative text-luxury-cream transition hover:text-luxury-gold"
        >
          <ShoppingBag size={21} />
          {cartCount > 0 && (
            <span className="absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center border border-luxury-bg bg-luxury-gold px-1 text-[9px] font-bold leading-none text-luxury-bg">
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          )}
        </Link>
      </header>

      {/* PAGE CONTENT */}
      <div className="min-h-screen lg:ml-[245px]">
        {children}
      </div>
    </div>
  );
}
