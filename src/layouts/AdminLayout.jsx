
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu, ShoppingBag, LogOut, X, AlertCircle, CheckCircle, Star,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import AdminSidebar from "../components/admin/AdminSidebar";
import { useOrders } from "../context/OrderContext";
import { useAuth } from "../context/AuthContext";

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const { orders = [] } = useOrders();
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const activeStatuses = ["pending", "confirmed", "processing"];

  const activeOrders = orders.filter((order) =>
    activeStatuses.includes(String(order.status || "").toLowerCase())
  );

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
      setSidebarOpen(false);
      setToast({
        type: "success",
        message: "Administrator logged out successfully.",
      });
      setTimeout(() => navigate("/login", { replace: true }), 900);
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

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/admin/reviews"
              aria-label="Manage product reviews"
              title="Manage Reviews"
              className="border border-luxury-gold/20 p-2 text-luxury-gold transition hover:bg-luxury-gold/10"
            >
              <Star size={19} />
            </Link>

            <Link
              to="/admin/orders"
              aria-label={`${activeOrders.length} active orders`}
              title="Active Orders"
              className="relative border border-luxury-gold/20 p-2 text-luxury-gold transition hover:bg-luxury-gold/10"
            >
              <ShoppingBag size={19} />

              {activeOrders.length > 0 && (
                <span className="absolute -right-2 -top-2 flex h-[18px] min-w-[18px] items-center justify-center border border-luxury-bg bg-luxury-gold px-1 text-[9px] font-bold text-luxury-bg">
                  {activeOrders.length > 99 ? "99+" : activeOrders.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-2 border border-luxury-gold/20 px-3 py-2 text-xs text-luxury-muted transition hover:border-red-400/50 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut size={17} />
              <span>{loggingOut ? "Logging out..." : "Logout"}</span>
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
