
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Users, UserCheck, ShoppingBag, Wallet,
  X, Mail, Phone, MapPin, CalendarDays, Eye,
  ChevronDown, UserRound
} from "lucide-react";
import { orders } from "../../data/orders";

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const getCustomerName = (order) =>
  order.customerName || order.customer?.name || order.name || "Guest Customer";

const getCustomerEmail = (order) =>
  order.email || order.customer?.email || "";

const getCustomerPhone = (order) =>
  order.phone || order.customer?.phone || "";

const getCustomerAddress = (order) =>
  order.address || order.deliveryAddress || order.customer?.address || "";

const getOrderTotal = (order) =>
  Number(order.total || order.totalAmount || order.amount || 0);

export default function AdminCustomers() {
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [statusFilter, setStatusFilter] = useState("All");

  const customers = useMemo(() => {
    const customerMap = new Map();

    (Array.isArray(orders) ? orders : []).forEach((order) => {
      const name = getCustomerName(order);
      const email = getCustomerEmail(order);
      const phone = getCustomerPhone(order);
      const key = email.toLowerCase() || phone || name.toLowerCase();

      if (!customerMap.has(key)) {
        customerMap.set(key, {
          id: key,
          name,
          email,
          phone,
          address: getCustomerAddress(order),
          orders: [],
          totalSpent: 0,
          lastOrder: order.createdAt || order.date || "",
        });
      }

      const customer = customerMap.get(key);
      customer.orders.push(order);
      customer.totalSpent += getOrderTotal(order);
      customer.lastOrder = order.createdAt || order.date || customer.lastOrder;
    });

    return Array.from(customerMap.values()).sort(
      (a, b) => b.totalSpent - a.totalSpent
    );
  }, []);

  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch = [
      customer.name, customer.email, customer.phone
    ].some((value) =>
      String(value || "").toLowerCase().includes(search.toLowerCase())
    );

    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Returning" && customer.orders.length > 1) ||
      (statusFilter === "New" && customer.orders.length === 1);

    return matchesSearch && matchesStatus;
  });

  const totalRevenue = customers.reduce(
    (sum, customer) => sum + customer.totalSpent, 0
  );

  const returningCustomers = customers.filter(
    (customer) => customer.orders.length > 1
  ).length;

  const stats = [
    { label: "Total Customers", value: customers.length, icon: Users },
    { label: "Returning Customers", value: returningCustomers, icon: UserCheck },
    { label: "Total Orders", value: customers.reduce((sum, customer) => sum + customer.orders.length, 0), icon: ShoppingBag },
    { label: "Customer Revenue", value: formatPrice(totalRevenue), icon: Wallet },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-luxury-gold">
          Store Management
        </p>
        <h1 className="mt-2 font-serif text-3xl text-luxury-cream sm:text-4xl">
          Customers
        </h1>
        <p className="mt-2 text-sm text-luxury-muted">
          View and manage your store's customers.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              className="border border-luxury-gold/20 bg-luxury-surface p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-luxury-muted">{stat.label}</p>
                  <p className="mt-3 text-xl font-semibold text-luxury-cream">
                    {stat.value}
                  </p>
                </div>
                <div className="border border-luxury-gold/20 p-3 text-luxury-gold">
                  <Icon size={20} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="border border-luxury-gold/20 bg-luxury-surface">
        <div className="flex flex-col gap-4 border-b border-luxury-gold/20 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-serif text-xl text-luxury-cream">
              Customer Directory
            </h2>
            <p className="mt-1 text-xs text-luxury-muted">
              {filteredCustomers.length} customers found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2 border border-luxury-gold/20 px-3">
              <Search size={17} className="text-luxury-muted" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search customers..."
                className="w-full bg-transparent py-3 text-sm text-luxury-cream outline-none placeholder:text-luxury-muted sm:w-56"
              />
            </div>

            <div className="relative">
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full appearance-none border border-luxury-gold/20 bg-luxury-bg px-4 py-3 pr-9 text-sm text-luxury-cream outline-none"
              >
                <option>All</option>
                <option>New</option>
                <option>Returning</option>
              </select>
              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-luxury-gold"
              />
            </div>
          </div>
        </div>

        {filteredCustomers.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Users size={35} className="mx-auto text-luxury-gold/50" />
            <p className="mt-4 text-sm text-luxury-cream">
              No customers found
            </p>
            <p className="mt-1 text-xs text-luxury-muted">
              Customers will appear here when orders are available.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="border-b border-luxury-gold/20 bg-luxury-bg/50">
                <tr className="text-[10px] uppercase tracking-wider text-luxury-muted">
                  <th className="px-5 py-4 font-medium">Customer</th>
                  <th className="px-5 py-4 font-medium">Contact</th>
                  <th className="px-5 py-4 font-medium">Orders</th>
                  <th className="px-5 py-4 font-medium">Total Spent</th>
                  <th className="px-5 py-4 font-medium">Customer Type</th>
                  <th className="px-5 py-4 font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-luxury-gold/10">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="text-sm">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-luxury-gold/20 bg-luxury-card text-luxury-gold">
                          <UserRound size={18} />
                        </div>
                        <div>
                          <p className="font-medium text-luxury-cream">
                            {customer.name}
                          </p>
                          <p className="mt-1 text-xs text-luxury-muted">
                            {customer.email || "No email provided"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-xs text-luxury-muted">
                      {customer.phone || "No phone provided"}
                    </td>

                    <td className="px-5 py-4 text-luxury-cream">
                      {customer.orders.length}
                    </td>

                    <td className="px-5 py-4 font-medium text-luxury-gold">
                      {formatPrice(customer.totalSpent)}
                    </td>

                    <td className="px-5 py-4">
                      <span className="border border-luxury-gold/20 px-2 py-1 text-[10px] uppercase tracking-wider text-luxury-gold">
                        {customer.orders.length > 1 ? "Returning" : "New"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedCustomer(customer)}
                        className="flex items-center gap-2 border border-luxury-gold/30 px-3 py-2 text-xs text-luxury-gold transition hover:bg-luxury-gold hover:text-luxury-bg"
                      >
                        <Eye size={14} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedCustomer && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-luxury-gold/20 bg-luxury-surface"
            >
              <div className="flex items-center justify-between border-b border-luxury-gold/20 p-5">
                <div>
                  <p className="text-xs uppercase tracking-widest text-luxury-gold">
                    Customer Profile
                  </p>
                  <h2 className="mt-2 font-serif text-2xl text-luxury-cream">
                    {selectedCustomer.name}
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="border border-luxury-gold/20 p-2 text-luxury-gold hover:bg-luxury-gold/10"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="grid gap-4 p-5 sm:grid-cols-2">
                <div className="flex items-center gap-3 border border-luxury-gold/10 p-4">
                  <Mail size={18} className="text-luxury-gold" />
                  <div className="min-w-0">
                    <p className="text-xs text-luxury-muted">Email</p>
                    <p className="break-all text-sm text-luxury-cream">
                      {selectedCustomer.email || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 border border-luxury-gold/10 p-4">
                  <Phone size={18} className="text-luxury-gold" />
                  <div>
                    <p className="text-xs text-luxury-muted">Phone</p>
                    <p className="text-sm text-luxury-cream">
                      {selectedCustomer.phone || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 border border-luxury-gold/10 p-4 sm:col-span-2">
                  <MapPin size={18} className="shrink-0 text-luxury-gold" />
                  <div>
                    <p className="text-xs text-luxury-muted">Address</p>
                    <p className="text-sm text-luxury-cream">
                      {selectedCustomer.address || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="border border-luxury-gold/10 p-4">
                  <p className="text-xs text-luxury-muted">Total Orders</p>
                  <p className="mt-2 text-xl text-luxury-cream">
                    {selectedCustomer.orders.length}
                  </p>
                </div>

                <div className="border border-luxury-gold/10 p-4">
                  <p className="text-xs text-luxury-muted">Total Spent</p>
                  <p className="mt-2 text-xl text-luxury-gold">
                    {formatPrice(selectedCustomer.totalSpent)}
                  </p>
                </div>
              </div>

              <div className="border-t border-luxury-gold/20 p-5">
                <h3 className="font-serif text-lg text-luxury-cream">
                  Order History
                </h3>

                <div className="mt-4 space-y-3">
                  {selectedCustomer.orders.map((order, index) => (
                    <div
                      key={order.id || order.reference || index}
                      className="flex flex-col gap-2 border border-luxury-gold/10 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm text-luxury-cream">
                          {order.reference || order.id || `Order ${index + 1}`}
                        </p>
                        <p className="mt-1 flex items-center gap-2 text-xs text-luxury-muted">
                          <CalendarDays size={13} />
                          {order.createdAt || order.date || "Date unavailable"}
                        </p>
                      </div>
                      <p className="font-medium text-luxury-gold">
                        {formatPrice(getOrderTotal(order))}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-luxury-gold/20 p-5">
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="w-full border border-luxury-gold/30 py-3 text-xs uppercase tracking-widest text-luxury-gold transition hover:bg-luxury-gold hover:text-luxury-bg"
                >
                  Close Profile
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
