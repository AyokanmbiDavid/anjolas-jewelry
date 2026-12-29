
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard, ShoppingBag, Package, Layers, Users,
  Settings, Store, X, LogOut, CheckCircle, AlertCircle,
  CalendarDays, Star,
} from "lucide-react";
import { useOrders } from "../../context/OrderContext";
import { useAuth } from "../../context/AuthContext";

const links = [
  { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { name: "Orders", path: "/admin/orders", icon: ShoppingBag, showBadge: true },
  { name: "Products", path: "/admin/products", icon: Package },
  { name: "Reviews", path: "/admin/reviews", icon: Star },
  { name: "Events", path: "/admin/events", icon: CalendarDays },
  { name: "Collections", path: "/admin/collections", icon: Layers },
  { name: "Customers", path: "/admin/customers", icon: Users },
  { name: "Settings", path: "/admin/settings", icon: Settings },
];

export default function AdminSidebar({ open, onClose }) {
  const { orders = [] } = useOrders();
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const [toast, setToast] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const activeStatuses = ["pending", "confirmed", "processing"];

  const activeOrders = orders.filter((order) =>
    activeStatuses.includes(String(order.status || "").toLowerCase())
  );

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);

    try {
      await signOut();
      setToast({
        type: "success",
        message: "You have been logged out successfully.",
      });
      onClose?.();
      setTimeout(() => navigate("/login", { replace: true }), 900);
    } catch (error) {
      setToast({
        type: "error",
        message: error.message || "Unable to log out.",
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
              <CheckCircle size={19} className="text-luxury-gold" />
            ) : (
              <AlertCircle size={19} className="text-red-400" />
            )}

            <p className="flex-1 text-xs text-luxury-cream">{toast.message}</p>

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

      {open && (
        <button
          type="button"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-luxury-gold/20 bg-luxury-bg transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-luxury-gold/20 px-6">
          <div>
            <p className="font-serif text-xl text-luxury-gold">ANJOLA'S</p>
            <p className="text-[10px] tracking-[3px] text-luxury-muted">
              JEWELRY ADMIN
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin menu"
            className="text-luxury-muted hover:text-luxury-gold lg:hidden"
          >
            <X size={21} />
          </button>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto p-4">
          <p className="mb-4 px-3 text-[10px] uppercase tracking-[2px] text-luxury-muted">
            Main Menu
          </p>

          {links.map(({ name, path, icon: Icon, showBadge }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/admin"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center justify-between border px-4 py-3 text-sm transition ${
                  isActive
                    ? "border-luxury-gold/40 bg-luxury-gold/10 text-luxury-gold"
                    : "border-transparent text-luxury-muted hover:border-luxury-gold/20 hover:text-luxury-cream"
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon size={18} />
                {name}
              </span>

              {showBadge && activeOrders.length > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center border border-luxury-gold/40 bg-luxury-gold px-1 text-[10px] font-bold text-luxury-bg">
                  {activeOrders.length > 99 ? "99+" : activeOrders.length}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-luxury-gold/20 p-4">
          <NavLink
            to="/"
            onClick={onClose}
            className="flex items-center gap-3 px-4 py-3 text-sm text-luxury-muted hover:text-luxury-gold"
          >
            <Store size={18} />
            View Store
          </NavLink>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 px-4 py-3 text-sm text-luxury-muted transition hover:text-red-400 disabled:opacity-50"
          >
            <LogOut size={18} />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>
    </>
  );
}
