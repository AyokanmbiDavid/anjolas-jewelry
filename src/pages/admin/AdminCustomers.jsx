
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Search, Users, UserCheck, ShieldCheck, ShoppingBag, Wallet, X,
  Mail, Phone, CalendarDays, Eye, UserRound, RefreshCw, AlertCircle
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
    : parsed.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
};

const pageVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

function Skeleton({ className = "" }) {
  return (
    <div className={`animate-pulse bg-luxury-gold/10 ${className}`} />
  );
}

function Toast({ message, type, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -15, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -15, scale: 0.96 }}
      transition={{ duration: 0.25 }}
      className="fixed right-4 top-4 z-[200] flex max-w-sm items-center gap-3 border border-luxury-gold/20 bg-luxury-surface p-4 shadow-2xl"
    >
      {type === "error" ? (
        <AlertCircle size={18} className="shrink-0 text-red-400" />
      ) : (
        <ShieldCheck size={18} className="shrink-0 text-luxury-gold" />
      )}
      <p className="flex-1 text-xs text-luxury-cream">{message}</p>
      <button onClick={onClose} aria-label="Close notification">
        <X size={16} className="text-luxury-muted" />
      </button>
    </motion.div>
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
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [toast, setToast] = useState(null);

  const duration = reduceMotion ? 0 : 0.35;

  const loadAccounts = async (showSuccess = false) => {
    setAccountsLoading(true);
    setError("");

    try {
      const data = await getAllAccounts();
      setAccounts(Array.isArray(data) ? data : []);
      if (showSuccess) {
        setToast({ type: "success", message: "Accounts refreshed successfully." });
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
        return orderEmail && orderEmail === String(account.email || "").toLowerCase();
      });

      return {
        ...account,
        orders: accountOrders,
        totalSpent: accountOrders.reduce((sum, order) => sum + getOrderTotal(order), 0),
        lastOrder: accountOrders
          .map(getOrderDate)
          .filter(Boolean)
          .sort((a, b) => new Date(b) - new Date(a))[0] || "",
      };
    });
  }, [accounts, orders]);

  const admins = accountList.filter((account) => normalizeRole(account.role) === "admin");
  const users = accountList.filter((account) => normalizeRole(account.role) === "user");

  const filteredAccounts = useMemo(() => {
    let result = accountList;

    if (activeTab === "Users") {
      result = result.filter((account) => normalizeRole(account.role) === "user");
    } else if (activeTab === "Admins") {
      result = result.filter((account) => normalizeRole(account.role) === "admin");
    }

    const query = search.toLowerCase().trim();

    if (query) {
      result = result.filter((account) =>
        [account.name, account.email, account.phone, account.role, account.id]
          .some((value) => String(value || "").toLowerCase().includes(query))
      );
    }

    return result;
  }, [accountList, activeTab, search]);

  const totalOrders = accountList.reduce((sum, account) => sum + account.orders.length, 0);
  const totalRevenue = accountList.reduce((sum, account) => sum + account.totalSpent, 0);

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

  const openAccount = (account) => setSelectedAccount(account);

  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8 scroll-smooth pb-8"
      style={{ scrollBehavior: "smooth", WebkitOverflowScrolling: "touch" }}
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

      <motion.div variants={itemVariants} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-luxury-gold">Store Management</p>
          <h1 className="mt-2 font-serif text-3xl text-luxury-cream sm:text-4xl">Account Directory</h1>
          <p className="mt-2 text-sm text-luxury-muted">
            Manage all registered customer and administrator accounts.
          </p>
        </div>

        <motion.button
          whileTap={reduceMotion ? {} : { scale: 0.97 }}
          whileHover={reduceMotion ? {} : { y: -2 }}
          onClick={() => loadAccounts(true)}
          disabled={accountsLoading}
          className="flex items-center justify-center gap-2 border border-luxury-gold/30 px-4 py-3 text-xs text-luxury-gold transition-colors duration-300 hover:bg-luxury-gold hover:text-luxury-bg disabled:opacity-50"
        >
          <RefreshCw size={15} className={accountsLoading ? "animate-spin" : ""} />
          Refresh Accounts
        </motion.button>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              variants={itemVariants}
              whileHover={reduceMotion ? {} : { y: -4 }}
              transition={{ duration }}
              className="border border-luxury-gold/20 bg-luxury-surface p-5 transition-colors duration-300 hover:border-luxury-gold/50"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-luxury-muted">{stat.label}</p>
                  {accountsLoading ? (
                    <Skeleton className="mt-3 h-7 w-24" />
                  ) : (
                    <motion.p
                      key={String(stat.value)}
                      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3 text-xl font-semibold text-luxury-cream"
                    >
                      {stat.value}
                    </motion.p>
                  )}
                </div>
                <div className="border border-luxury-gold/20 p-3 text-luxury-gold">
                  <Icon size={20} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      <motion.div variants={itemVariants} className="border border-luxury-gold/20 bg-luxury-surface">
        <div className="space-y-5 border-b border-luxury-gold/20 p-5">
          <div>
            <h2 className="font-serif text-xl text-luxury-cream">Registered Accounts</h2>
            <p className="mt-1 text-xs text-luxury-muted">
              {accountsLoading ? "Loading accounts..." : `${filteredAccounts.length} accounts found`}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <motion.button
                key={tab.label}
                whileTap={reduceMotion ? {} : { scale: 0.96 }}
                onClick={() => setActiveTab(tab.label)}
                className={`relative flex items-center gap-2 border px-4 py-2.5 text-xs transition-colors duration-300 ${
                  activeTab === tab.label
                    ? "border-luxury-gold bg-luxury-gold text-luxury-bg"
                    : "border-luxury-gold/20 text-luxury-muted hover:border-luxury-gold hover:text-luxury-gold"
                }`}
              >
                {tab.label}
                <span className="text-[10px]">{tab.count}</span>
                {activeTab === tab.label && (
                  <motion.span
                    layoutId="account-active-tab"
                    className="absolute inset-0 -z-0"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
              </motion.button>
            ))}
          </div>

          <div className="flex items-center gap-2 border border-luxury-gold/20 px-3 transition-colors duration-300 focus-within:border-luxury-gold/70">
            <Search size={17} className="shrink-0 text-luxury-muted" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, phone or account ID..."
              className="w-full bg-transparent py-3 text-sm text-luxury-cream outline-none placeholder:text-luxury-muted"
            />
            {search && (
              <button onClick={() => setSearch("")} aria-label="Clear search">
                <X size={15} className="text-luxury-muted hover:text-luxury-gold" />
              </button>
            )}
          </div>
        </div>

        {error ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-5 py-16 text-center">
            <AlertCircle size={32} className="mx-auto text-red-400" />
            <p className="mt-4 text-sm text-red-400">{error}</p>
            <button
              onClick={() => loadAccounts()}
              className="mt-5 border border-luxury-gold/30 px-5 py-3 text-xs text-luxury-gold transition hover:bg-luxury-gold hover:text-luxury-bg"
            >
              Try Again
            </button>
          </motion.div>
        ) : accountsLoading || ordersLoading ? (
          <div className="space-y-4 p-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4 border-b border-luxury-gold/10 pb-4">
                <Skeleton className="h-10 w-10 shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-36" />
                  <Skeleton className="h-3 w-52 max-w-full" />
                </div>
                <Skeleton className="hidden h-6 w-16 sm:block" />
                <Skeleton className="hidden h-6 w-20 md:block" />
              </div>
            ))}
          </div>
        ) : filteredAccounts.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="px-5 py-16 text-center">
            <Users size={35} className="mx-auto text-luxury-gold/50" />
            <p className="mt-4 text-sm text-luxury-cream">No accounts found</p>
            <p className="mt-1 text-xs text-luxury-muted">
              Try another search or account category.
            </p>
          </motion.div>
        ) : (
          <div className="overflow-x-auto overscroll-x-contain">
            <table className="w-full min-w-[850px] text-left">
              <thead className="border-b border-luxury-gold/20 bg-luxury-bg/50">
                <tr className="text-[10px] uppercase tracking-wider text-luxury-muted">
                  <th className="px-5 py-4 font-medium">Account</th>
                  <th className="px-5 py-4 font-medium">Contact</th>
                  <th className="px-5 py-4 font-medium">Role</th>
                  <th className="px-5 py-4 font-medium">Orders</th>
                  <th className="px-5 py-4 font-medium">Total Spent</th>
                  <th className="px-5 py-4 font-medium">Registered</th>
                  <th className="px-5 py-4 font-medium">Action</th>
                </tr>
              </thead>
              <motion.tbody
                initial="hidden"
                animate="visible"
                variants={{ visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.035 } } }}
                className="divide-y divide-luxury-gold/10"
              >
                <AnimatePresence mode="popLayout">
                  {filteredAccounts.map((account) => {
                    const isAdmin = normalizeRole(account.role) === "admin";

                    return (
                      <motion.tr
                        key={account.id}
                        layout={!reduceMotion}
                        variants={itemVariants}
                        initial="hidden"
                        animate="visible"
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.25 }}
                        className="text-sm transition-colors duration-200 hover:bg-luxury-gold/[0.035]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-luxury-gold/20 bg-luxury-card text-luxury-gold">
                              {isAdmin ? <ShieldCheck size={18} /> : <UserRound size={18} />}
                            </div>
                            <div>
                              <p className="font-medium text-luxury-cream">{account.name || "Unnamed Account"}</p>
                              <p className="mt-1 text-xs text-luxury-muted">{account.email || "No email available"}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-xs text-luxury-muted">{account.phone || "No phone provided"}</td>
                        <td className="px-5 py-4">
                          <span className={`border px-2 py-1 text-[10px] uppercase tracking-wider ${
                            isAdmin
                              ? "border-luxury-gold/50 bg-luxury-gold/10 text-luxury-gold"
                              : "border-blue-400/30 text-blue-300"
                          }`}>
                            {isAdmin ? "Admin" : "User"}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-luxury-cream">{account.orders.length}</td>
                        <td className="px-5 py-4 font-medium text-luxury-gold">{formatPrice(account.totalSpent)}</td>
                        <td className="px-5 py-4 text-xs text-luxury-muted">{formatDate(account.created_at)}</td>
                        <td className="px-5 py-4">
                          <motion.button
                            whileTap={reduceMotion ? {} : { scale: 0.95 }}
                            onClick={() => openAccount(account)}
                            className="flex items-center gap-2 border border-luxury-gold/30 px-3 py-2 text-xs text-luxury-gold transition-colors duration-300 hover:bg-luxury-gold hover:text-luxury-bg"
                          >
                            <Eye size={14} /> View
                          </motion.button>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </motion.tbody>
            </table>
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {selectedAccount && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-4"
            onClick={() => setSelectedAccount(null)}
          >
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 25, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto overscroll-contain border border-luxury-gold/20 bg-luxury-surface shadow-2xl"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-luxury-gold/20 bg-luxury-surface/95 p-5 backdrop-blur-md">
                <div>
                  <p className="text-xs uppercase tracking-widest text-luxury-gold">
                    {normalizeRole(selectedAccount.role) === "admin" ? "Administrator Profile" : "Customer Profile"}
                  </p>
                  <h2 className="mt-2 font-serif text-2xl text-luxury-cream">
                    {selectedAccount.name || "Unnamed Account"}
                  </h2>
                </div>
                <motion.button
                  whileTap={reduceMotion ? {} : { scale: 0.9, rotate: 5 }}
                  onClick={() => setSelectedAccount(null)}
                  className="border border-luxury-gold/20 p-2 text-luxury-gold transition hover:bg-luxury-gold/10"
                >
                  <X size={20} />
                </motion.button>
              </div>

              <div className="grid gap-4 p-5 sm:grid-cols-2">
                <ProfileInfo icon={Mail} label="Email" value={selectedAccount.email || "Not provided"} />
                <ProfileInfo icon={Phone} label="Phone" value={selectedAccount.phone || "Not provided"} />
                <ProfileInfo icon={UserRound} label="Gender" value={selectedAccount.gender || "Not provided"} />
                <ProfileInfo icon={ShieldCheck} label="Account Role" value={normalizeRole(selectedAccount.role)} capitalize />
                <ProfileInfo icon={CalendarDays} label="Registration Date" value={formatDate(selectedAccount.created_at)} wide />
                <div className="border border-luxury-gold/10 p-4">
                  <p className="text-xs text-luxury-muted">Total Orders</p>
                  <p className="mt-2 text-xl text-luxury-cream">{selectedAccount.orders.length}</p>
                </div>
                <div className="border border-luxury-gold/10 p-4">
                  <p className="text-xs text-luxury-muted">Total Spent</p>
                  <p className="mt-2 text-xl text-luxury-gold">{formatPrice(selectedAccount.totalSpent)}</p>
                </div>
              </div>

              <div className="border-t border-luxury-gold/20 p-5">
                <h3 className="font-serif text-lg text-luxury-cream">Order History</h3>
                {selectedAccount.orders.length === 0 ? (
                  <p className="mt-4 border border-luxury-gold/10 p-5 text-center text-xs text-luxury-muted">
                    This account has not placed any orders yet.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {selectedAccount.orders.map((order, index) => (
                      <motion.div
                        key={order.id || order.reference || index}
                        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.04 }}
                        className="flex flex-col gap-2 border border-luxury-gold/10 p-4 transition-colors duration-200 hover:border-luxury-gold/30 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="text-sm text-luxury-cream">
                            {order.reference || order.id || `Order ${index + 1}`}
                          </p>
                          <p className="mt-1 flex items-center gap-2 text-xs text-luxury-muted">
                            <CalendarDays size={13} /> {formatDate(getOrderDate(order))}
                          </p>
                          <p className="mt-1 text-[10px] uppercase tracking-wider text-luxury-muted">
                            {order.status || "Status unavailable"}
                          </p>
                        </div>
                        <p className="font-medium text-luxury-gold">{formatPrice(getOrderTotal(order))}</p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-luxury-gold/20 p-5">
                <motion.button
                  whileTap={reduceMotion ? {} : { scale: 0.98 }}
                  onClick={() => setSelectedAccount(null)}
                  className="w-full border border-luxury-gold/30 py-3 text-xs uppercase tracking-widest text-luxury-gold transition-colors duration-300 hover:bg-luxury-gold hover:text-luxury-bg"
                >
                  Close Profile
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function ProfileInfo({ icon: Icon, label, value, wide = false, capitalize = false }) {
  return (
    <div className={`flex min-w-0 items-center gap-3 border border-luxury-gold/10 p-4 ${wide ? "sm:col-span-2" : ""}`}>
      <Icon size={18} className="shrink-0 text-luxury-gold" />
      <div className="min-w-0">
        <p className="text-xs text-luxury-muted">{label}</p>
        <p className={`break-words text-sm text-luxury-cream ${capitalize ? "capitalize" : ""}`}>
          {value}
        </p>
      </div>
    </div>
  );
}
