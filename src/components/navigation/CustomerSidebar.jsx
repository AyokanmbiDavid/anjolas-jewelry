
import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home, ShoppingBag, Gem, Heart, UserRound, Instagram, X,
  Package, LayoutDashboard, ShoppingCart, LogOut, AlertCircle
} from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useOrders } from "../../context/OrderContext";

const links = [
  { name: "Home", path: "/", icon: Home },
  { name: "Shop", path: "/shop", icon: ShoppingBag },
  { name: "Collections", path: "/collections", icon: Gem },
  { name: "Wishlist", path: "/wishlist", icon: Heart },
  { name: "My Account", path: "/account", icon: UserRound },
  { name: "My Orders", path: "/my-orders", icon: Package, showBadge: true },
];

export default function CustomerSidebar({ open, onClose }) {
  return (
    <>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm lg:hidden"
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: "easeInOut" }}
              className="fixed inset-y-0 left-0 z-[110] flex w-[280px] max-w-[85vw] flex-col border-r border-luxury-border bg-luxury-surface px-6 py-9 lg:hidden"
            >
              <SidebarContent onClose={onClose} mobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <aside className="fixed inset-y-0 left-0 z-50 hidden w-[245px] flex-col border-r border-luxury-border bg-luxury-surface px-6 py-9 lg:flex">
        <SidebarContent />
      </aside>
    </>
  );
}

function SidebarContent({ onClose, mobile = false }) {
  const { cartCount } = useCart();
  const { orders } = useOrders();
  const [toast, setToast] = useState(null);

  const orderCount = orders?.length || 0;

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleLogout = () => {
    setToast("Logout will be available when authentication is connected.");
  };

  return (
    <>
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="fixed right-4 top-4 z-[150] flex max-w-sm items-center gap-3 border border-luxury-gold/30 bg-luxury-surface p-4 shadow-xl"
          >
            <AlertCircle size={19} className="shrink-0 text-luxury-gold" />
            <p className="flex-1 text-xs text-luxury-cream">{toast}</p>
            <button onClick={() => setToast(null)} aria-label="Close notification">
              <X size={16} className="text-luxury-muted" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {mobile && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="absolute right-5 top-5 text-luxury-cream transition hover:text-luxury-gold"
        >
          <X size={23} />
        </button>
      )}

      <NavLink to="/" onClick={onClose} className="flex flex-col items-center gap-2 text-luxury-gold">
        <span className="font-display text-2xl tracking-[2px]">ANJOLA'S</span>
        <span className="text-[9px] tracking-[4px] text-luxury-cream">J E W E L R Y</span>
      </NavLink>

      <div className="my-9 h-px bg-luxury-border" />

      <span className="mb-4 ml-2 text-[9px] font-semibold tracking-[3px] text-luxury-gold">
        MENU
      </span>

      <nav className="flex flex-col gap-2">
        {links.map(({ name, path, icon: Icon, showBadge }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-none px-3 py-3.5 text-sm transition duration-200 ${
                isActive
                  ? "bg-luxury-gold/10 text-luxury-gold"
                  : "text-luxury-muted hover:bg-luxury-gold/5 hover:text-luxury-gold"
              }`
            }
          >
            <span className="flex items-center gap-4">
              <Icon size={18} strokeWidth={1.7} />
              {name}
            </span>

            {showBadge && orderCount > 0 && (
              <span className="flex min-h-6 min-w-6 items-center justify-center border border-luxury-gold/40 bg-luxury-gold px-1.5 text-[10px] font-semibold text-luxury-bg">
                {orderCount > 99 ? "99+" : orderCount}
              </span>
            )}
          </NavLink>
        ))}

        <NavLink
          to="/cart"
          onClick={onClose}
          className={({ isActive }) =>
            `flex items-center gap-4 rounded-none px-3 py-3.5 text-sm transition duration-200 ${
              isActive
                ? "bg-luxury-gold/10 text-luxury-gold"
                : "text-luxury-muted hover:bg-luxury-gold/5 hover:text-luxury-gold"
            }`
          }
        >
          <ShoppingCart size={18} strokeWidth={1.7} />
          Shopping Cart
        </NavLink>
      </nav>

      <div className="mt-auto">
        <NavLink
          to="/admin"
          onClick={onClose}
          className={({ isActive }) =>
            `mb-7 flex items-center gap-3 border border-luxury-border px-3 py-3.5 text-sm transition ${
              isActive
                ? "bg-luxury-gold/10 text-luxury-gold"
                : "text-luxury-muted hover:border-luxury-gold hover:text-luxury-gold"
            }`
          }
        >
          <LayoutDashboard size={18} strokeWidth={1.7} />
          <span>Navigate to Admin</span>
        </NavLink>

        <div className="mb-7 border border-luxury-border bg-luxury-card p-4">
          <span className="text-[9px] tracking-[2px] text-luxury-gold">
            THE ART OF GIVING
          </span>
          <p className="my-3 text-xs leading-6 text-luxury-muted">
            Find a beautiful gift for someone special.
          </p>
          <a href="/shop" onClick={onClose} className="text-[11px] text-luxury-gold hover:text-luxury-goldLight">
            Explore gifts →
          </a>
        </div>

        <a
          href="#footer"
          onClick={onClose}
          className="flex items-center gap-3 text-xs text-luxury-muted transition hover:text-luxury-gold"
        >
          <Instagram size={17} />
          Follow our journey
        </a>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-6 flex w-full items-center gap-3 border-t border-luxury-border pt-5 text-sm text-luxury-muted transition hover:text-red-400"
        >
          <LogOut size={18} />
          Logout
        </button>

        <p className="mt-6 text-[9px] tracking-wider text-luxury-muted/60">
          © {new Date().getFullYear()} ANJOLA'S
        </p>
      </div>
    </>
  );
}
