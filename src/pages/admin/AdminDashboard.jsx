
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ShoppingBag, Package, Users, Wallet, ArrowUpRight,
  CheckCircle, AlertCircle, X,
} from "lucide-react";
import { supabase } from "../../services/supabaseClient";

const formatPrice = amount => new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
}).format(Number(amount) || 0);

const formatDate = date => {
  if (!date) return "Date unavailable";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? "Date unavailable" : parsed.toLocaleDateString("en-NG", {
    day: "numeric", month: "short", year: "numeric",
  });
};

const statusLabels = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const statusStyles = {
  pending: "border-yellow-400/30 text-yellow-400",
  confirmed: "border-blue-400/30 text-blue-400",
  processing: "border-purple-400/30 text-purple-400",
  shipped: "border-cyan-400/30 text-cyan-400",
  delivered: "border-green-400/30 text-green-400",
  cancelled: "border-red-400/30 text-red-400",
};

const initialStats = [
  { title: "Total Sales", value: "₦0", icon: Wallet, note: "Paid orders only" },
  { title: "Total Orders", value: "0", icon: ShoppingBag, note: "All customer orders" },
  { title: "Products", value: "0", icon: Package, note: "Products in database" },
  { title: "Customers", value: "0", icon: Users, note: "Registered customers" },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(initialStats);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const notify = useCallback((type, message) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);

    try {
      const [
        salesResult,
        ordersCountResult,
        productsResult,
        customersResult,
        recentResult,
      ] = await Promise.all([
        supabase.from("orders").select("total").eq("payment_status", "paid"),
        supabase.from("orders").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "user"),
        supabase.from("orders")
          .select("id, reference, order_number, customer_name, total, status, created_at")
          .order("created_at", { ascending: false })
          .limit(6),
      ]);

      const errors = [
        salesResult.error,
        ordersCountResult.error,
        productsResult.error,
        customersResult.error,
        recentResult.error,
      ].filter(Boolean);

      if (errors.length) throw errors[0];
      
      const { data: salesOrders, error: salesError } = await supabase
        .from("orders")
        .select("total")
        .neq("status", "confirmed");
      
      if (salesError) throw salesError;
      
      const totalSales = (salesOrders || []).reduce(
        (sum, order) => sum + Number(order.total || 0), 0
      );
      
      setStats([
        { title: "Total Sales", value: formatPrice(totalSales), icon: Wallet, note: "Paid orders only" },
        { title: "Total Orders", value: String(ordersCountResult.count ?? 0), icon: ShoppingBag, note: "All customer orders" },
        { title: "Products", value: String(productsResult.count ?? 0), icon: Package, note: "Products in database" },
        { title: "Customers", value: String(customersResult.count ?? 0), icon: Users, note: "Registered customers" },
      ]);

      setRecentOrders(recentResult.data || []);
    } catch (error) {
      console.error("Dashboard loading error:", error);
      notify("error", error.message || "Could not load dashboard information.");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs uppercase tracking-[3px] text-luxury-gold">Store Overview</p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl">Dashboard</h1>
          <p className="mt-2 text-sm text-luxury-muted">
            Welcome to Anjola's Jewelry administration.
          </p>
        </div>
        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="flex items-center justify-center gap-2 border border-luxury-gold/30 px-4 py-3 text-sm text-luxury-gold transition hover:border-luxury-gold disabled:opacity-50"
        >
          <ArrowUpRight size={16} className={loading ? "animate-pulse" : ""} />
          Refresh Dashboard
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ title, value, icon: Icon, note }) => (
          <div
            key={title}
            className="border border-luxury-gold/20 bg-luxury-surface p-5 transition hover:border-luxury-gold/50"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-luxury-muted">{title}</p>
              <Icon size={21} className="text-luxury-gold" />
            </div>
            <p className="mt-5 text-3xl font-semibold">
              {loading ? <span className="text-luxury-muted">...</span> : value}
            </p>
            <p className="mt-2 text-xs text-luxury-muted">{note}</p>
          </div>
        ))}
      </div>

      <div className="border border-luxury-gold/20 bg-luxury-surface p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl">Recent Orders</h2>
            <p className="mt-1 text-xs text-luxury-muted">Your latest six customer orders</p>
          </div>
          <ShoppingBag size={22} className="text-luxury-gold" />
        </div>

        <div className="mt-6 space-y-3">
          {loading ? (
            <div className="py-12 text-center text-sm text-luxury-muted">
              Loading recent orders...
            </div>
          ) : recentOrders.length > 0 ? (
            recentOrders.map(order => {
              const status = String(order.status || "pending").toLowerCase();

              return (
                <div
                  key={order.id}
                  className="flex flex-col justify-between gap-4 border border-luxury-gold/15 bg-luxury-bg p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="break-all text-sm font-semibold text-luxury-gold">
                      {order.reference || order.order_number || "No reference"}
                    </p>
                    <p className="mt-1 text-sm text-luxury-cream">
                      {order.customer_name || "Customer"}
                    </p>
                    <p className="mt-1 text-xs text-luxury-muted">
                      {formatDate(order.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <p className="text-sm font-semibold">{formatPrice(order.total)}</p>
                    <span className={`border px-3 py-1 text-xs ${statusStyles[status] || statusStyles.pending}`}>
                      {statusLabels[status] || status}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-12 text-center">
              <ShoppingBag size={36} className="mx-auto text-luxury-gold" />
              <p className="mt-4 text-sm">No orders to display yet.</p>
              <p className="mt-2 text-xs text-luxury-muted">
                New customer orders will appear here.
              </p>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: 20 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: -20, x: 20 }}
            className={`fixed right-4 top-4 z-[200] flex max-w-[calc(100vw-2rem)] items-center gap-3 border bg-luxury-card px-4 py-4 shadow-xl sm:right-6 sm:top-6 ${
              toast.type === "success" ? "border-luxury-gold/50" : "border-red-400/50"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle size={19} className="shrink-0 text-luxury-gold" />
            ) : (
              <AlertCircle size={19} className="shrink-0 text-red-400" />
            )}
            <p className="text-xs text-luxury-cream">{toast.message}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="ml-2 text-luxury-muted hover:text-luxury-cream"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
