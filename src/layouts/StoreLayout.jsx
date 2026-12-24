
import { useEffect, useState } from "react";
import { Menu, ShoppingBag, LogOut, CheckCircle, AlertCircle, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import CustomerSidebar from "../components/navigation/CustomerSidebar";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function StoreLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const { cartCount } = useCart();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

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

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await signOut();

      setMenuOpen(false);
      setToast({
        type: "success",
        message: "You have been logged out successfully.",
      });

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 900);
    } catch (error) {
      setToast({
        type: "error",
        message: error.message || "Unable to log out. Please try again.",
      });
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-luxury-bg text-luxury-cream">
      <CustomerSidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed right-4 top-4 z-[180] flex max-w-sm items-center gap-3 border bg-luxury-surface p-4 shadow-xl ${
              toast.type === "success"
                ? "border-luxury-gold/30"
                : "border-red-500/40"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle size={19} className="shrink-0 text-luxury-gold" />
            ) : (
              <AlertCircle size={19} className="shrink-0 text-red-400" />
            )}

            <p className="flex-1 text-sm">{toast.message}</p>

            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Close notification"
            >
              <X size={17} className="text-luxury-muted" />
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

        <Link
          to="/"
          className="font-display text-sm tracking-[1.5px] text-luxury-gold"
        >
          ANJOLA'S <span className="text-[10px] text-luxury-cream">JEWELRY</span>
        </Link>

        <div className="flex items-center gap-5">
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

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Logout"
              className="text-luxury-muted transition hover:text-red-400 disabled:opacity-50"
            >
              <LogOut size={20} />
            </button>
          )}
        </div>
      </header>

      {/* PAGE CONTENT */}
      <div className="min-h-screen lg:ml-[245px]">
        {children}
      </div>
    </div>
  );
}
