
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Search, Users, UserCheck, ShieldCheck, ShoppingBag, Wallet, X,
  Mail, Phone, CalendarDays, Eye, UserRound, RefreshCw, AlertCircle,
  ArrowUpDown, MapPin
} from "lucide-react";
import { useOrders } from "../../context/OrderContext";
import { getAllAccounts } from "../../services/accountService";

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const normalizeRole = (role) => String(role || "user").toLowerCase().trim();
const getOrderTotal = (order) => Number(order.total || order.totalAmount || order.amount || 0);
const getOrderDate = (order) => order.date || order.createdAt || order.created_at || "";
const getOrderEmail = (order) => String(order.customerEmail || order.customer?.email || "").toLowerCase();
const getOrderUserId = (order) => order.userId || order.user_id || order.customerId || "";

const formatDate = (date) => {
  if (!date) return "Date unavailable";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? date
    : parsed.toLocaleDateString("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

const pageVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, staggerChildren: 0.04 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25 } },
};

function Skeleton({ className = "" }) {
  return <div className={`animate-pulse bg-luxury-gold/10 ${className}`} />;
}

function Toast({ message, type, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="fixed right-4 top-4 z-[200] flex max-w-sm items-center gap-3 border border-luxury-gold/20 bg-luxury-surface p-4 shadow-2xl"
    >
      {type === "error" ? (
        <AlertCircle size={18} className="shrink-0 text-red-400" />
      ) : (
        <ShieldCheck size={18} className="shrink-0 text-luxury-gold" />
      )}
      <p className="flex-1 text-xs text-luxury-cream">{message}</p>
      <button onClick={onClose} aria-label="Close notification">
        <X size={15} className="text-luxury-muted" />
      </button>
    </motion.div>
  );
}

function ProfileInfo({ icon: Icon, label, value, wide = false, capitalize = false }) {
  return (
    <div className={`flex min-w-0 items-start gap-3 border border-luxury-gold/10 p-3 ${wide ? "sm:col-span-2" : ""}`}>
      <Icon size={17} className="mt-0.5 shrink-0 text-luxury-gold" />
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wider text-luxury-muted">{label}</p>
        <p className={`mt-1 break-words text-xs text-luxury-cream ${capitalize ? "capitalize" : ""}`}>
          {value}
        </p>
      </div>
    </div>
  );
}

function StatItem({ icon: Icon, label, value, loading }) {
  return (
    <div className="flex min-w-0 items-center gap-3 border border-luxury-gold/15 bg-luxury-surface px-3 py-3">
      <div className="shrink-0 border border-luxury-gold/20 p-2 text-luxury-gold">
        <Icon size={17} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-[10px] text-luxury-muted">{label}</p>
        {loading ? (
          <Skeleton className="mt-2 h-4 w-16" />
        ) : (
          <p className="mt-1 truncate text-sm font-semibold text-luxury-cream">{value}</p>
        )}
      </div>
    </div>
  );
}

export default function AdminCustomers() {
  const { orders = [], ordersLoading } = useOrders();
  const reduceMotion = useReducedMotion();

  const [accounts, setAccounts] = useState([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [toast, setToast] = useState(null);

  const loadAccounts = async (showSuccess = false) => {
    setAccountsLoading(true);
    setError("");

    try {
      const data = await getAllAccounts();
      setAccounts(Array.isArray(data) ? data : []);

      if (showSuccess) {
        setToast({
          type: "success",
          message: "Accounts refreshed successfully.",
        });
      }
    } catch (err) {
      const message = err.message || "Unable to load accounts.";
      setError(message);
      setToast({ type: "error", message });
    } finally {
      setAccountsLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const accountList = useMemo(() => {
    return accounts.map((account) => {
      const accountOrders = orders.filter((order) => {
        const orderUserId = getOrderUserId(order);
        const orderEmail = getOrderEmail(order);

        if (orderUserId) return orderUserId === account.id;

        return (
          orderEmail &&
          orderEmail === String(account.email || "").toLowerCase()
        );
      });

      return {
        ...account,
        orders: accountOrders,
        totalSpent: accountOrders.reduce(
          (sum, order) => sum + getOrderTotal(order),
          0
        ),
        lastOrder: accountOrders
          .map(getOrderDate)
          .filter(Boolean)
          .sort((a, b) => new Date(b) - new Date(a))[0] || "",
      };
    });
  }, [accounts, orders]);

  const admins = accountList.filter(
    (account) => normalizeRole(account.role) === "admin"
  );

  const users = accountList.filter(
    (account) => normalizeRole(account.role) === "user"
  );

  const filteredAccounts = useMemo(() => {
    let result = [...accountList];

    if (activeTab === "Users") {
      result = result.filter(
        (account) => normalizeRole(account.role) === "user"
      );
    } else if (activeTab === "Admins") {
      result = result.filter(
        (account) => normalizeRole(account.role) === "admin"
      );
    }

    const query = search.toLowerCase().trim();

    if (query) {
      result = result.filter((account) =>
        [
          account.name,
          account.email,
          account.phone,
          account.role,
          account.id,
        ].some((value) =>
          String(value || "").toLowerCase().includes(query)
        )
      );
    }

    result.sort((a, b) => {
      if (sortBy === "name") {
        return String(a.name || "").localeCompare(String(b.name || ""));
      }

      if (sortBy === "orders") {
        return b.orders.length - a.orders.length;
      }

      if (sortBy === "spent") {
        return b.totalSpent - a.totalSpent;
      }

      return new Date(b.created_at || 0) - new Date(a.created_at || 0);
    });

    return result;
  }, [accountList, activeTab, search, sortBy]);

  const totalOrders = accountList.reduce(
    (sum, account) => sum + account.orders.length,
    0
  );

  const totalRevenue = accountList.reduce(
    (sum, account) => sum + account.totalSpent,
    0
  );

  const stats = [
    { label: "Total Accounts", value: accountList.length, icon: Users },
    { label: "Customer Accounts", value: users.length, icon: UserCheck },
    { label: "Admin Accounts", value: admins.length, icon: ShieldCheck },
    { label: "Total Orders", value: totalOrders, icon: ShoppingBag },
    { label: "Total Order Value", value: formatPrice(totalRevenue), icon: Wallet },
  ];

  const tabs = [
    { label: "All", count: accountList.length },
    { label: "Users", count: users.length },
    { label: "Admins", count: admins.length },
  ];

  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="space-y-5 pb-8"
    >
      <AnimatePresence>
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </AnimatePresence>

      <motion.div
        variants={itemVariants}
        className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold">
            Store Management
          </p>
          <h1 className="mt-1 font-serif text-2xl text-luxury-cream sm:text-3xl">
            Account Directory
          </h1>
          <p className="mt-1 text-xs text-luxury-muted">
            Registered customers and administrators.
          </p>
        </div>

        <button
          onClick={() => loadAccounts(true)}
          disabled={accountsLoading}
          className="flex items-center justify-center gap-2 border border-luxury-gold/30 px-3 py-2.5 text-xs text-luxury-gold transition hover:bg-luxury-gold hover:text-luxury-bg disabled:opacity-50"
        >
          <RefreshCw size={14} className={accountsLoading ? "animate-spin" : ""} />
          Refresh Accounts
        </button>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5"
      >
        {stats.map((stat) => (
          <StatItem
            key={stat.label}
            {...stat}
            loading={accountsLoading || ordersLoading}
          />
        ))}
      </motion.div>

      <motion.section
        variants={itemVariants}
        className="border border-luxury-gold/20 bg-luxury-surface"
      >
        <div className="space-y-3 border-b border-luxury-gold/15 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-lg text-luxury-cream">
                Registered Accounts
              </h2>
              <p className="mt-1 text-[10px] text-luxury-muted">
                {accountsLoading
                  ? "Loading accounts..."
                  : `${filteredAccounts.length} accounts found`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.label}
                onClick={() => setActiveTab(tab.label)}
                className={`flex items-center gap-2 border px-3 py-2 text-[10px] transition ${
                  activeTab === tab.label
                    ? "border-luxury-gold bg-luxury-gold text-luxury-bg"
                    : "border-luxury-gold/20 text-luxury-muted hover:border-luxury-gold hover:text-luxury-gold"
                }`}
              >
                {tab.label}
                <span>{tab.count}</span>
              </button>
            ))}
          </div>

          <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
            <div className="flex min-w-0 items-center gap-2 border border-luxury-gold/20 px-3 focus-within:border-luxury-gold/70">
              <Search size={15} className="shrink-0 text-luxury-muted" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search accounts..."
                className="w-full bg-transparent py-2.5 text-xs text-luxury-cream outline-none placeholder:text-luxury-muted"
              />
              {search && (
                <button onClick={() => setSearch("")} aria-label="Clear search">
                  <X size={14} className="text-luxury-muted" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 border border-luxury-gold/20 px-3">
              <ArrowUpDown size={14} className="shrink-0 text-luxury-gold" />
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                className="min-w-0 bg-transparent py-2.5 text-xs text-luxury-cream outline-none"
              >
                <option value="newest" className="bg-luxury-surface">Newest first</option>
                <option value="name" className="bg-luxury-surface">Name A-Z</option>
                <option value="orders" className="bg-luxury-surface">Most orders</option>
                <option value="spent" className="bg-luxury-surface">Highest spending</option>
              </select>
            </div>
          </div>
        </div>

        {error ? (
          <div className="px-4 py-12 text-center">
            <AlertCircle size={30} className="mx-auto text-red-400" />
            <p className="mt-3 text-xs text-red-400">{error}</p>
            <button
              onClick={() => loadAccounts()}
              className="mt-4 border border-luxury-gold/30 px-4 py-2 text-xs text-luxury-gold"
            >
              Try Again
            </button>
          </div>
        ) : accountsLoading || ordersLoading ? (
          <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <div key={index} className="border border-luxury-gold/10 p-3">
                <Skeleton className="h-8 w-8" />
                <Skeleton className="mt-3 h-3 w-3/4" />
                <Skeleton className="mt-2 h-2 w-full" />
                <Skeleton className="mt-4 h-8 w-full" />
              </div>
            ))}
          </div>
        ) : filteredAccounts.length === 0 ? (
          <div className="px-4 py-14 text-center">
            <Users size={32} className="mx-auto text-luxury-gold/50" />
            <p className="mt-3 text-sm text-luxury-cream">No accounts found</p>
            <p className="mt-1 text-xs text-luxury-muted">
              Try another search or account category.
            </p>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
          >
            <AnimatePresence mode="popLayout">
              {filteredAccounts.map((account) => {
                const isAdmin = normalizeRole(account.role) === "admin";

                return (
                  <motion.article
                    key={account.id}
                    layout
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="flex min-w-0 flex-col border border-luxury-gold/15 bg-luxury-bg/40 p-3 transition-colors hover:border-luxury-gold/40"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-luxury-gold/20 bg-luxury-card text-luxury-gold">
                        {isAdmin ? <ShieldCheck size={17} /> : <UserRound size={17} />}
                      </div>

                      <span
                        className={`border px-1.5 py-1 text-[8px] uppercase tracking-wider ${
                          isAdmin
                            ? "border-luxury-gold/40 bg-luxury-gold/10 text-luxury-gold"
                            : "border-blue-400/30 text-blue-300"
                        }`}
                      >
                        {isAdmin ? "Admin" : "User"}
                      </span>
                    </div>

                    <div className="mt-3 min-w-0 flex-1">
                      <h3 className="truncate text-xs font-medium text-luxury-cream">
                        {account.name || "Unnamed Account"}
                      </h3>
                      <p className="mt-1 truncate text-[10px] text-luxury-muted">
                        {account.email || "No email available"}
                      </p>

                      <div className="mt-3 space-y-1.5 border-t border-luxury-gold/10 pt-2">
                        <div className="flex items-center justify-between gap-2 text-[10px]">
                          <span className="text-luxury-muted">Orders</span>
                          <span className="text-luxury-cream">{account.orders.length}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[10px]">
                          <span className="text-luxury-muted">Spent</span>
                          <span className="truncate font-medium text-luxury-gold">
                            {formatPrice(account.totalSpent)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedAccount(account)}
                      className="mt-3 flex w-full items-center justify-center gap-2 border border-luxury-gold/30 py-2 text-[10px] text-luxury-gold transition hover:bg-luxury-gold hover:text-luxury-bg"
                    >
                      <Eye size={13} />
                      View
                    </button>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </motion.section>

      <AnimatePresence>
        {selectedAccount && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-4"
            onClick={() => setSelectedAccount(null)}
          >
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.98 }}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto border border-luxury-gold/20 bg-luxury-surface shadow-2xl"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-luxury-gold/20 bg-luxury-surface/95 p-4 backdrop-blur-md">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-widest text-luxury-gold">
                    {normalizeRole(selectedAccount.role) === "admin"
                      ? "Administrator Profile"
                      : "Customer Profile"}
                  </p>
                  <h2 className="mt-1 truncate font-serif text-xl text-luxury-cream">
                    {selectedAccount.name || "Unnamed Account"}
                  </h2>
                </div>

                <button
                  onClick={() => setSelectedAccount(null)}
                  className="shrink-0 border border-luxury-gold/20 p-2 text-luxury-gold hover:bg-luxury-gold/10"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid gap-2 p-4 sm:grid-cols-2">
                <ProfileInfo icon={Mail} label="Email" value={selectedAccount.email || "Not provided"} />
                <ProfileInfo icon={Phone} label="Phone" value={selectedAccount.phone || "Not provided"} />
                <ProfileInfo icon={UserRound} label="Gender" value={selectedAccount.gender || "Not provided"} />
                <ProfileInfo icon={ShieldCheck} label="Account Role" value={normalizeRole(selectedAccount.role)} capitalize />
                <ProfileInfo icon={CalendarDays} label="Registration Date" value={formatDate(selectedAccount.created_at)} wide />
                {selectedAccount.address && (
                  <ProfileInfo icon={MapPin} label="Address" value={selectedAccount.address} wide />
                )}

                <div className="border border-luxury-gold/10 p-3">
                  <p className="text-[10px] uppercase tracking-wider text-luxury-muted">
                    Total Orders
                  </p>
                  <p className="mt-2 text-lg text-luxury-cream">
                    {selectedAccount.orders.length}
                  </p>
                </div>

                <div className="border border-luxury-gold/10 p-3">
                  <p className="text-[10px] uppercase tracking-wider text-luxury-muted">
                    Total Spent
                  </p>
                  <p className="mt-2 text-lg text-luxury-gold">
                    {formatPrice(selectedAccount.totalSpent)}
                  </p>
                </div>

                <ProfileInfo
                  icon={CalendarDays}
                  label="Last Order"
                  value={selectedAccount.lastOrder ? formatDate(selectedAccount.lastOrder) : "No orders yet"}
                  wide
                />
              </div>

              <div className="border-t border-luxury-gold/20 p-4">
                <h3 className="font-serif text-lg text-luxury-cream">
                  Order History
                </h3>

                {selectedAccount.orders.length === 0 ? (
                  <p className="mt-3 border border-luxury-gold/10 p-4 text-center text-xs text-luxury-muted">
                    This account has not placed any orders yet.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {selectedAccount.orders.map((order, index) => (
                      <div
                        key={order.id || order.reference || index}
                        className="flex flex-col gap-2 border border-luxury-gold/10 p-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs text-luxury-cream">
                            {order.reference || order.id || `Order ${index + 1}`}
                          </p>
                          <p className="mt-1 text-[10px] text-luxury-muted">
                            {formatDate(getOrderDate(order))}
                          </p>
                          <span className="mt-1 inline-block text-[9px] uppercase tracking-wider text-luxury-gold">
                            {order.status || "Status unavailable"}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-luxury-gold">
                          {formatPrice(getOrderTotal(order))}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-luxury-gold/20 p-4">
                <button
                  onClick={() => setSelectedAccount(null)}
                  className="w-full border border-luxury-gold/30 py-2.5 text-[10px] uppercase tracking-widest text-luxury-gold transition hover:bg-luxury-gold hover:text-luxury-bg"
                >
                  Close Profile
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
