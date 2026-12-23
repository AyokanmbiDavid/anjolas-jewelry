
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, ShoppingBag, LogOut, X, AlertCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import AdminSidebar from "../components/admin/AdminSidebar";
import { useOrders } from "../context/OrderContext";

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const { orders } = useOrders();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleLogout = () => {
    setToast("Admin logout will be available when authentication is connected.");
  };

  return (
    <div className="min-h-screen bg-luxury-bg text-luxury-cream">
      <AdminSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed right-4 top-4 z-[150] flex max-w-sm items-center gap-3 border border-luxury-gold/30 bg-luxury-surface p-4 shadow-xl"
          >
            <AlertCircle size={19} className="shrink-0 text-luxury-gold" />
            <p className="flex-1 text-xs">{toast}</p>
            <button onClick={() => setToast(null)} aria-label="Close notification">
              <X size={16} className="text-luxury-muted" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="min-h-screen lg:pl-[260px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-luxury-gold/20 bg-luxury-bg/95 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="text-luxury-gold lg:hidden"
            >
              <Menu size={24} />
            </button>

            <div>
              <p className="text-sm font-semibold">Admin Panel</p>
              <p className="text-[10px] text-luxury-muted">
                Manage your jewelry store
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/orders"
              aria-label={`${orders.length} total orders`}
              className="relative border border-luxury-gold/20 p-2 text-luxury-gold transition hover:bg-luxury-gold/10"
            >
              <ShoppingBag size={19} />

              {orders.length > 0 && (
                <span className="absolute -right-2 -top-2 flex h-[18px] min-w-[18px] items-center justify-center border border-luxury-bg bg-luxury-gold px-1 text-[9px] font-bold text-luxury-bg">
                  {orders.length > 99 ? "99+" : orders.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 border border-luxury-gold/20 px-3 py-2 text-xs text-luxury-muted transition hover:border-red-400/50 hover:text-red-400"
            >
              <LogOut size={17} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
