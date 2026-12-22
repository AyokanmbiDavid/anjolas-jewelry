import { useEffect, useState } from "react";
import { Menu, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import CustomerSidebar from "../components/navigation/CustomerSidebar";

export default function StoreLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);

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

        <Link
          to="/cart"
          aria-label="Shopping cart"
          className="text-luxury-cream transition hover:text-luxury-gold"
        >
          <ShoppingBag size={21} />
        </Link>
      </header>

      {/* PAGE CONTENT */}
      <div className="min-h-screen lg:ml-[245px]">
        {children}
      </div>
    </div>
  );
}
