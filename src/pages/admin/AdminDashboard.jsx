
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ShoppingBag, Package, Users, Wallet, RefreshCw,
  CheckCircle, AlertCircle, X, CalendarDays, ArrowUpRight,
} from "lucide-react";
import { supabase } from "../../services/supabaseClient";

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "Date unavailable";
  const parsed = new Date(date);

  return Number.isNaN(parsed.getTime())
    ? "Date unavailable"
    : parsed.toLocaleDateString("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

const statusLabels = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  received: "Received",
  cancelled: "Cancelled",
};

const statusStyles = {
  pending: "border-yellow-400/30 text-yellow-400 bg-yellow-400/5",
  confirmed: "border-blue-400/30 text-blue-400 bg-blue-400/5",
  processing: "border-purple-400/30 text-purple-400 bg-purple-400/5",
  received: "border-green-400/30 text-green-400 bg-green-400/5",
  cancelled: "border-red-400/30 text-red-400 bg-red-400/5",
};

const initialStats = [
  { title: "Total Sales", value: "₦0", icon: Wallet, note: "Paid orders only" },
  { title: "Total Orders", value: "0", icon: ShoppingBag, note: "All customer orders" },
  { title: "Products", value: "0", icon: Package, note: "Products in database" },
  { title: "Customers", value: "0", icon: Users, note: "Registered customers" },
];

function StatCard({ stat, loading }) {
  const Icon = stat.icon;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="border border-luxury-gold/15 bg-luxury-surface p-3 transition hover:border-luxury-gold/40 sm:p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-[10px] text-luxury-muted sm:text-xs">
          {stat.title}
        </p>
        <div className="shrink-0 border border-luxury-gold/20 p-2 text-luxury-gold">
          <Icon size={16} />
        </div>
      </div>

      <p className="mt-4 truncate text-xl font-semibold text-luxury-cream sm:text-2xl">
        {loading ? (
          <span className="text-luxury-muted">...</span>
        ) : stat.value}
      </p>

      <p className="mt-1 text-[9px] text-luxury-muted sm:text-[10px]">
        {stat.note}
      </p>
    </motion.div>
  );
}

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
        supabase
          .from("orders")
          .select("total")
          .eq("payment_status", "paid"),

        supabase
          .from("orders")
          .select("id", { count: "exact", head: true }),

        supabase
          .from("products")
          .select("id", { count: "exact", head: true }),

        supabase
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("role", "user"),

        supabase
          .from("orders")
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

      const totalSales = (salesResult.data || []).reduce(
        (sum, order) => sum + Number(order.total || 0),
        0
      );

      setStats([
        {
          title: "Total Sales",
          value: formatPrice(totalSales),
          icon: Wallet,
          note: "Paid orders only",
        },
        {
          title: "Total Orders",
          value: String(ordersCountResult.count ?? 0),
          icon: ShoppingBag,
          note: "All customer orders",
        },
        {
          title: "Products",
          value: String(productsResult.count ?? 0),
          icon: Package,
          note: "Products in database",
        },
        {
          title: "Customers",
          value: String(customersResult.count ?? 0),
          icon: Users,
          note: "Registered customers",
        },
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
    <div className="mx-auto max-w-7xl space-y-5 pb-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] uppercase tracking-[3px] text-luxury-gold">
            Store Overview
          </p>

          <h1 className="mt-1 font-serif text-2xl text-luxury-cream sm:text-3xl">
            Dashboard
          </h1>

          <p className="mt-1 text-xs text-luxury-muted">
            Welcome to Anjola's Jewelry administration.
          </p>
        </div>

        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="flex items-center justify-center gap-2 border border-luxury-gold/30 px-3 py-2.5 text-xs text-luxury-gold transition hover:bg-luxury-gold hover:text-luxury-bg disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh Dashboard
        </button>
      </div>

      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} stat={stat} loading={loading} />
        ))}
      </section>

      <section className="border border-luxury-gold/20 bg-luxury-surface">
        <div className="flex items-center justify-between gap-3 border-b border-luxury-gold/15 px-3 py-3 sm:px-4">
          <div>
            <h2 className="font-serif text-lg text-luxury-cream">
              Recent Orders
            </h2>
            <p className="mt-1 text-[10px] text-luxury-muted">
              Your latest six customer orders
            </p>
          </div>

          <ShoppingBag size={19} className="shrink-0 text-luxury-gold" />
        </div>

        <div className="divide-y divide-luxury-gold/10">
          {loading ? (
            <div className="py-12 text-center text-xs text-luxury-muted">
              Loading recent orders...
            </div>
          ) : recentOrders.length > 0 ? (
            recentOrders.map((order) => {
              const status = String(order.status || "pending").toLowerCase();

              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col gap-3 px-3 py-3 transition hover:bg-luxury-gold/[0.025] sm:flex-row sm:items-center sm:justify-between sm:px-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-luxury-gold/15 text-luxury-gold">
                      <ShoppingBag size={16} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-luxury-gold">
                        {order.reference || order.order_number || "No reference"}
                      </p>

                      <p className="mt-1 truncate text-xs text-luxury-cream">
                        {order.customer_name || "Customer"}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-[10px] text-luxury-muted">
                        <CalendarDays size={11} />
                        {formatDate(order.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <p className="text-xs font-semibold text-luxury-cream">
                      {formatPrice(order.total)}
                    </p>

                    <span
                      className={`border px-2 py-1 text-[9px] uppercase tracking-wider ${
                        statusStyles[status] || statusStyles.pending
                      }`}
                    >
                      {statusLabels[status] || status}
                    </span>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="py-12 text-center">
              <ShoppingBag size={30} className="mx-auto text-luxury-gold/50" />
              <p className="mt-3 text-xs text-luxury-cream">
                No orders to display yet.
              </p>
              <p className="mt-1 text-[10px] text-luxury-muted">
                New customer orders will appear here.
              </p>
            </div>
          )}
        </div>
      </section>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -15, x: 15 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: -15, x: 15 }}
            className={`fixed right-4 top-4 z-[200] flex max-w-[calc(100vw-2rem)] items-center gap-3 border bg-luxury-card px-4 py-3 shadow-xl ${
              toast.type === "success"
                ? "border-luxury-gold/50"
                : "border-red-400/50"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle size={17} className="shrink-0 text-luxury-gold" />
            ) : (
              <AlertCircle size={17} className="shrink-0 text-red-400" />
            )}

            <p className="flex-1 text-xs text-luxury-cream">
              {toast.message}
            </p>

            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="text-luxury-muted hover:text-luxury-cream"
            >
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
