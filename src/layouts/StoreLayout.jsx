
import { useEffect, useState } from "react";
import { Menu, ShoppingBag, UserRound, LogIn } from "lucide-react";
import { Link } from "react-router-dom";
import CustomerSidebar from "../components/navigation/CustomerSidebar";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function StoreLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { cartCount } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen bg-luxury-bg text-luxury-cream">
      <CustomerSidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />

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

          {user ? (
            <Link
              to="/account"
              aria-label="My profile"
              title="My Profile"
              className="text-luxury-gold transition hover:text-luxury-cream"
            >
              <UserRound size={21} />
            </Link>
          ) : (
            <Link
              to="/login"
              aria-label="Sign in"
              title="Sign In"
              className="flex items-center gap-1.5 text-luxury-gold transition hover:text-luxury-cream"
            >
              <LogIn size={20} />
              <span className="text-[9px] font-semibold uppercase tracking-wider">Sign In</span>
            </Link>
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
