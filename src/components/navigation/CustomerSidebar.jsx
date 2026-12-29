import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home, ShoppingBag, Gem, Heart, UserRound, Instagram, X,
  Package, LayoutDashboard, ShoppingCart, CalendarDays,
  LogOut, LogIn, CheckCircle, AlertCircle, Music2, Sparkles,
  ArrowUpRight,Star
} from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useOrders } from "../../context/OrderContext";
import { useAuth } from "../../context/AuthContext";

const INSTAGRAM_URL = "https://www.instagram.com/anjolas_jewelry?bqrl=MXZkYmdudTUyM3RlYg==";
const TIKTOK_URL = "https://www.tiktok.com/@anjolas.jewelry?_r=1&_t=ZS-9CZkRr9orju";

const links = [
  { name: "Home", path: "/", icon: Home },
  { name: "Shop", path: "/shop", icon: ShoppingBag },
  { name: "Collections", path: "/collections", icon: Gem },
  { name: "Wishlist", path: "/wishlist", icon: Heart },
  { name: "My Account", path: "/account", icon: UserRound },
  { name: "My Orders", path: "/my-orders", icon: Package, showBadge: true },
  { name: "Events", path: "/events", icon: CalendarDays },
  { name: "My Reviews", path: "/my-reviews", icon: Star },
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
              className="fixed inset-y-0 left-0 z-[110] flex h-[100dvh] w-[280px] max-w-[85vw] flex-col overflow-hidden border-r border-luxury-border bg-luxury-surface px-5 py-5 lg:hidden"
            >
              <SidebarContent onClose={onClose} mobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <aside className="fixed inset-y-0 left-0 z-50 hidden h-screen w-[245px] flex-col overflow-hidden border-r border-luxury-border bg-luxury-surface px-5 py-5 lg:flex">
        <SidebarContent />
      </aside>
    </>
  );
}

function SidebarContent({ onClose, mobile = false }) {
  const { cartCount } = useCart();
  const { orders = [] } = useOrders();
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const [toast, setToast] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const orderCount = orders.filter((order) =>
    ["pending", "confirmed", "processing"].includes(
      String(order.status || "").toLowerCase().trim()
    )
  ).length;

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await signOut();
      setToast({
        type: "success",
        message: "You have been logged out successfully."
      });
      onClose?.();
      setTimeout(() => navigate("/login", { replace: true }), 900);
    } catch (error) {
      setToast({
        type: "error",
        message: error.message || "Unable to log out. Please try again."
      });
      setLoggingOut(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="fixed right-4 top-4 z-[200] flex max-w-sm items-center gap-3 border border-luxury-gold/30 bg-luxury-surface p-4 shadow-xl"
          >
            {toast.type === "success" ? (
              <CheckCircle size={18} className="shrink-0 text-luxury-gold" />
            ) : (
              <AlertCircle size={18} className="shrink-0 text-red-400" />
            )}

            <p className="flex-1 text-xs text-luxury-cream">
              {toast.message}
            </p>

            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Close notification"
            >
              <X size={15} className="text-luxury-muted" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {mobile && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="absolute right-5 top-5 z-20 text-luxury-cream transition hover:text-luxury-gold"
        >
          <X size={22} />
        </button>
      )}

      {/* Brand */}
      <div className="shrink-0">
        <NavLink
          to="/"
          onClick={onClose}
          className="flex flex-col items-center gap-2 text-luxury-gold"
        >
          <span className="font-display text-2xl tracking-[2px]">
            ANJOLA'S
          </span>
          <span className="text-[9px] tracking-[4px] text-luxury-cream">
            J E W E L R Y
          </span>
        </NavLink>

        <div className="my-5 h-px bg-luxury-border" />

        <span className="mb-2 ml-2 block text-[9px] font-semibold tracking-[3px] text-luxury-gold">
          MENU
        </span>
      </div>

      {/* Navigation */}
      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain pb-4 pr-1 [scrollbar-width:thin] [scrollbar-color:#C5A46D_transparent]">
        {links.map(({ name, path, icon: Icon, showBadge }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center justify-between px-3 py-3 text-xs transition duration-200 ${
                isActive
                  ? "bg-luxury-gold/10 text-luxury-gold"
                  : "text-luxury-muted hover:bg-luxury-gold/5 hover:text-luxury-gold"
              }`
            }
          >
            <span className="flex items-center gap-3">
              <Icon size={17} strokeWidth={1.7} />
              {name}
            </span>

            {showBadge && orderCount > 0 && (
              <span className="flex min-h-5 min-w-5 items-center justify-center border border-luxury-gold/40 bg-luxury-gold px-1.5 text-[9px] font-semibold text-luxury-bg">
                {orderCount > 99 ? "99+" : orderCount}
              </span>
            )}
          </NavLink>
        ))}

        <NavLink
          to="/cart"
          onClick={onClose}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-3 text-xs transition duration-200 ${
              isActive
                ? "bg-luxury-gold/10 text-luxury-gold"
                : "text-luxury-muted hover:bg-luxury-gold/5 hover:text-luxury-gold"
            }`
          }
        >
          <ShoppingCart size={17} strokeWidth={1.7} />
          Shopping Cart

          {cartCount > 0 && (
            <span className="ml-auto border border-luxury-gold/40 bg-luxury-gold px-2 py-1 text-[9px] font-bold text-luxury-bg">
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          )}
        </NavLink>
      </nav>

      {/* Bottom section */}
      <div className="mt-auto shrink-0 border-t border-luxury-border pt-3">
        {user && profile?.role === "admin" && (
          <NavLink
            to="/admin"
            onClick={onClose}
            className={({ isActive }) =>
              `mb-3 flex items-center gap-3 border border-luxury-border px-3 py-2.5 text-xs transition ${
                isActive
                  ? "bg-luxury-gold/10 text-luxury-gold"
                  : "text-luxury-muted hover:border-luxury-gold hover:text-luxury-gold"
              }`
            }
          >
            <LayoutDashboard size={16} strokeWidth={1.7} />
            Navigate to Admin
          </NavLink>
        )}

        {/* Special brand feature */}
        <div className="relative mb-3 overflow-hidden border border-luxury-gold/30 bg-luxury-card p-3">
          <div className="pointer-events-none absolute -right-4 -top-5 h-20 w-20 border border-luxury-gold/10" />

          <div className="relative flex items-center gap-2">
            <Sparkles size={14} className="text-luxury-gold" />
            <span className="text-[9px] font-semibold tracking-[2px] text-luxury-gold">
              THE ANJOLA EDIT
            </span>
          </div>

          <p className="relative mt-2 font-display text-sm text-luxury-cream">
            A little sparkle. A lasting impression.
          </p>

          <p className="relative mt-1 text-[10px] leading-5 text-luxury-muted">
            Discover pieces made to make every moment special.
          </p>

          <Link
            to="/collections"
            onClick={onClose}
            className="relative mt-3 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-widest text-luxury-gold transition hover:text-luxury-goldLight"
          >
            Discover the edit
            <ArrowUpRight size={13} />
          </Link>
        </div>

        {/* Social links */}
        <div className="mb-3 border border-luxury-border p-3">
          <p className="mb-3 text-[9px] font-semibold tracking-[2px] text-luxury-gold">
            FOLLOW OUR WORLD
          </p>

          <div className="grid grid-cols-2 gap-2">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="flex items-center justify-center gap-2 border border-luxury-border px-2 py-2.5 text-[10px] text-luxury-muted transition hover:border-luxury-gold hover:text-luxury-gold"
            >
              <Instagram size={15} />
              Instagram
            </a>

            <a
              href={TIKTOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="flex items-center justify-center gap-2 border border-luxury-border px-2 py-2.5 text-[10px] text-luxury-muted transition hover:border-luxury-gold hover:text-luxury-gold"
            >
              <Music2 size={15} />
              TikTok
            </a>
          </div>
        </div>

        {user ? (
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 border-t border-luxury-border pt-3 text-xs text-luxury-muted transition hover:text-red-400 disabled:opacity-50"
          >
            <LogOut size={17} />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        ) : (
          <Link
            to="/login"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 border border-luxury-gold bg-luxury-gold px-3 py-3 text-[10px] font-semibold uppercase tracking-[2px] text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold"
          >
            <LogIn size={15} />
            Sign In / Register
          </Link>
        )}

        <p className="mt-3 text-center text-[9px] tracking-wider text-luxury-muted/60">
          © {new Date().getFullYear()} ANJOLA'S JEWELRY
        </p>
      </div>
    </>
  );
}