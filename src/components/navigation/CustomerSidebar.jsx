import { NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  ShoppingBag,
  Gem,
  Heart,
  UserRound,
  Instagram,
  X,
} from "lucide-react";

const links = [
  { name: "Home", path: "/", icon: Home },
  { name: "Shop", path: "/shop", icon: ShoppingBag },
  { name: "Collections", path: "/collections", icon: Gem },
  { name: "Wishlist", path: "/wishlist", icon: Heart },
  { name: "My Account", path: "/account", icon: UserRound },
];

export default function CustomerSidebar({ open, onClose }) {
  return (
    <>
      {/* MOBILE BACKDROP AND DRAWER */}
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

      {/* DESKTOP SIDEBAR */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-[245px] flex-col border-r border-luxury-border bg-luxury-surface px-6 py-9 lg:flex">
        <SidebarContent />
      </aside>
    </>
  );
}

function SidebarContent({ onClose, mobile = false }) {
  return (
    <>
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

      <div className="my-9 h-px bg-luxury-border" />

      <span className="mb-4 ml-2 text-[9px] font-semibold tracking-[3px] text-luxury-gold">
        MENU
      </span>

      <nav className="flex flex-col gap-2">
        {links.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-4 rounded-md px-3 py-3.5 text-sm transition duration-200 ${
                isActive
                  ? "bg-luxury-gold/10 text-luxury-gold"
                  : "text-luxury-muted hover:bg-luxury-gold/5 hover:text-luxury-gold"
              }`
            }
          >
            <Icon size={18} strokeWidth={1.7} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto">
        <div className="mb-7 border border-luxury-border bg-luxury-card p-4">
          <span className="text-[9px] tracking-[2px] text-luxury-gold">
            THE ART OF GIVING
          </span>

          <p className="my-3 text-xs leading-6 text-luxury-muted">
            Find a beautiful gift for someone special.
          </p>

          <a
            href="/shop"
            onClick={onClose}
            className="text-[11px] text-luxury-gold hover:text-luxury-goldLight"
          >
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

        <p className="mt-6 text-[9px] tracking-wider text-luxury-muted/60">
          © {new Date().getFullYear()} ANJOLA'S
        </p>
      </div>
    </>
  );
}
