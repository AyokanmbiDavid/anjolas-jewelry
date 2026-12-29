
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  RefreshCw,
  Package,
  ShoppingBag,
  Eye,
  X,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  CreditCard,
  Trash2,
  CheckCircle2,
  Clock3,
  ChevronDown,
  Ban,
  UserRound,
  ClipboardList,
} from "lucide-react";
import { useOrders } from "../../context/OrderContext";

const STATUSES = ["pending", "confirmed", "processing", "received", "cancelled"];

const TABS = [
  { id: "all", label: "All Orders", icon: ShoppingBag },
  { id: "processing", label: "To Be Processed", icon: Clock3 },
  { id: "received", label: "Received", icon: CheckCircle2 },
  { id: "cancelled", label: "Cancelled", icon: Ban },
];

const GOLD = "#C5A46D";

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleString("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Date unavailable";

const getReference = (order) =>
  order.reference || order.orderNumber || order.order_number || order.id;

const getCustomer = (order) =>
  order.customer?.name ||
  order.customerName ||
  order.customer_name ||
  "Unknown customer";

const getStatus = (order) =>
  String(order.status || "pending").toLowerCase();

const statusStyles = {
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  confirmed: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  processing: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  received: "bg-green-500/10 text-green-400 border-green-500/20",
  cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
};

function StatusBadge({ status }) {
  const value = String(status || "pending").toLowerCase();

  return (
    <span
      className={`inline-flex items-center border px-2.5 py-1 text-xs font-medium capitalize ${
        statusStyles[value] || statusStyles.pending
      }`}
    >
      {value}
    </span>
  );
}

function InfoRow({ icon: Icon, children }) {
  return (
    <div className="flex items-start gap-3 text-sm text-gray-300">
      <Icon size={17} className="mt-0.5 shrink-0 text-[#C5A46D]" />
      <span className="min-w-0 break-words">{children}</span>
    </div>
  );
}

function DetailSection({ title, children }) {
  return (
    <section className="border-b border-gray-800 pb-5 last:border-0 last:pb-0">
      <h3 className="mb-4 text-sm font-semibold text-[#E0C18B]">{title}</h3>
      {children}
    </section>
  );
}

function OrderDetailsModal({ order, onClose, onUpdateStatus, onDelete }) {
  const [selectedStatus, setSelectedStatus] = useState(
    String(order.status || "pending").toLowerCase()
  );

  const items = order.items || order.order_items || [];
  const shipping = order.shippingAddress || order.shipping_address || {};

  const customerName = getCustomer(order);
  const customerEmail =
    order.customer?.email ||
    order.customerEmail ||
    order.customer_email ||
    "Not provided";
  const customerPhone =
    order.customer?.phone ||
    order.customerPhone ||
    order.phone ||
    "Not provided";

  const reference = getReference(order);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-[#111110]/85 p-3 sm:p-5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 15 }}
          onClick={(event) => event.stopPropagation()}
          className="max-h-[92vh] w-full max-w-3xl overflow-y-auto border border-gray-800 bg-[#191917]"
        >
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-gray-800 bg-[#191917] px-5 py-4 sm:px-6">
            <div className="min-w-0">
              <p className="text-xs text-[#C5A46D]">ORDER INFORMATION</p>
              <h2 className="mt-1 break-all text-lg font-semibold text-white">
                {reference}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="shrink-0 border border-gray-700 p-2 text-gray-400 transition hover:border-[#C5A46D] hover:text-[#E0C18B]"
              aria-label="Close order details"
            >
              <X size={19} />
            </button>
          </div>

          <div className="space-y-7 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="mb-2 text-xs text-gray-500">Current status</p>
                <StatusBadge status={order.status} />
              </div>

              <div>
                <p className="mb-2 text-xs text-gray-500">Order date</p>
                <p className="flex items-center gap-2 text-sm text-gray-300">
                  <CalendarDays size={16} className="text-[#C5A46D]" />
                  {formatDate(order.date || order.createdAt || order.created_at)}
                </p>
              </div>
            </div>

            <DetailSection title={`Products (${items.length})`}>
              {items.length ? (
                <div className="divide-y divide-gray-800">
                  {items.map((item, index) => {
                    const name =
                      item.name || item.product_name || "Unnamed product";
                    const image = item.image || item.product_image || "";
                    const price = Number(item.price ?? item.unit_price ?? 0);
                    const quantity = Number(item.quantity || 1);
                    const total = Number(
                      item.lineTotal ?? item.line_total ?? price * quantity
                    );

                    return (
                      <div
                        key={item.id || item.productId || index}
                        className="flex flex-wrap items-center gap-4 py-4 first:pt-0 last:pb-0"
                      >
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden bg-[#111110]">
                          {image ? (
                            <img
                              src={image}
                              alt={name}
                              className="h-full w-full object-cover"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <Package size={23} className="text-gray-600" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-white">{name}</p>
                          <p className="mt-1 text-xs text-gray-500">
                            {item.category || item.product_category || "Product"}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            {formatMoney(price)} × {quantity}
                          </p>
                        </div>

                        <p className="text-sm font-semibold text-[#E0C18B]">
                          {formatMoney(total)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  No products found for this order.
                </p>
              )}
            </DetailSection>

            <DetailSection title="Customer information">
              <div className="space-y-4">
                <InfoRow icon={UserRound}>{customerName}</InfoRow>
                <InfoRow icon={Mail}>{customerEmail}</InfoRow>
                <InfoRow icon={Phone}>{customerPhone}</InfoRow>
              </div>
            </DetailSection>

            <DetailSection title="Delivery information">
              <div className="space-y-4">
                <InfoRow icon={MapPin}>
                  <span>
                    {shipping.address || order.deliveryAddress || "Not provided"}
                    <br />
                    {[
                      shipping.city || order.deliveryCity,
                      shipping.state || order.deliveryState,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </InfoRow>

                {(shipping.note || order.deliveryNote || order.notes) && (
                  <p className="border-l-2 border-[#C5A46D]/50 pl-3 text-xs leading-5 text-gray-400">
                    Note: {shipping.note || order.deliveryNote || order.notes}
                  </p>
                )}
              </div>
            </DetailSection>

            <DetailSection title="Payment summary">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-400">
                  <span>Subtotal</span>
                  <span>{formatMoney(order.subtotal)}</span>
                </div>

                <div className="flex justify-between text-gray-400">
                  <span>Delivery fee</span>
                  <span>
                    {formatMoney(order.deliveryFee ?? order.delivery_fee)}
                  </span>
                </div>

                <div className="flex justify-between border-t border-gray-800 pt-3 font-semibold text-white">
                  <span>Total amount</span>
                  <span className="text-[#E0C18B]">
                    {formatMoney(order.total)}
                  </span>
                </div>

                <div className="flex flex-wrap justify-between gap-2 pt-2 text-xs text-gray-500">
                  <span className="flex items-center gap-2">
                    <CreditCard size={15} className="text-[#C5A46D]" />
                    {order.paymentMethod || order.payment_method || "WhatsApp"}
                  </span>
                  <span>
                    Payment: {order.paymentStatus || order.payment_status || "Pending"}
                  </span>
                </div>
              </div>
            </DetailSection>

            <DetailSection title="Manage order status">
              <p className="mb-3 text-xs leading-5 text-gray-500">
                Select a new status for this order. You can also move an order
                back to an earlier status.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <select
                    value={selectedStatus}
                    onChange={(event) => setSelectedStatus(event.target.value)}
                    className="w-full appearance-none border border-gray-700 bg-[#111110] px-4 py-3 pr-10 text-sm capitalize text-white outline-none focus:border-[#C5A46D]"
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#C5A46D]"
                  />
                </div>

                <button
                  type="button"
                  disabled={
                    selectedStatus === String(order.status || "pending").toLowerCase()
                  }
                  onClick={() => onUpdateStatus(reference, selectedStatus)}
                  className="bg-[#C5A46D] px-5 py-3 text-sm font-semibold text-[#111110] transition hover:bg-[#E0C18B] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Save changes
                </button>
              </div>
            </DetailSection>

            <div className="flex justify-end border-t border-gray-800 pt-5">
              <button
                type="button"
                onClick={() => onDelete(reference)}
                className="inline-flex items-center gap-2 border border-red-900/60 px-4 py-3 text-sm text-red-400 transition hover:bg-red-950/30"
              >
                <Trash2 size={16} />
                Delete order
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function OrderRow({ order, onView }) {
  const reference = getReference(order);
  const customer = getCustomer(order);
  const items = order.items || order.order_items || [];

  return (
    <div className="flex flex-col gap-4 border-b border-gray-800 px-4 py-5 last:border-b-0 transition hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-3">
          <p className="break-all text-sm font-semibold text-[#E0C18B]">
            {reference}
          </p>
          <StatusBadge status={order.status} />
        </div>

        <p className="mt-2 text-sm text-gray-200">{customer}</p>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            <Package size={13} />
            {items.length} {items.length === 1 ? "product" : "products"}
          </span>

          <span className="flex items-center gap-1.5">
            <CalendarDays size={13} />
            {formatDate(order.date || order.createdAt || order.created_at)}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <div>
          <p className="text-xs text-gray-500">Order total</p>
          <p className="mt-1 text-sm font-semibold text-[#E0C18B]">
            {formatMoney(order.total)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onView(order)}
          className="inline-flex items-center gap-2 border border-gray-700 px-4 py-2.5 text-xs font-medium text-gray-300 transition hover:border-[#C5A46D] hover:text-[#E0C18B]"
        >
          <Eye size={15} />
          View
        </button>
      </div>
    </div>
  );
}

export default function AdminOrders() {
  const {
    orders = [],
    loading,
    refreshOrders,
    updateOrder,
    deleteOrder,
  } = useOrders();

  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders
      .filter((order) => {
        const status = getStatus(order);

        const matchesTab =
          activeTab === "all" ||
          (activeTab === "processing" &&
            ["pending", "confirmed", "processing"].includes(status)) ||
          status === activeTab;

        const searchableValues = [
          getReference(order),
          getCustomer(order),
          order.customer?.email,
          order.customerEmail,
          order.customer_email,
          order.customer?.phone,
          order.customerPhone,
          order.phone,
        ];

        const matchesSearch =
          !query ||
          searchableValues
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(query));

        return matchesTab && matchesSearch;
      })
      .sort(
        (a, b) =>
          new Date(b.date || b.createdAt || b.created_at || 0) -
          new Date(a.date || a.createdAt || a.created_at || 0)
      );
  }, [orders, search, activeTab]);

  const tabCounts = useMemo(
    () => ({
      all: orders.length,
      processing: orders.filter((order) =>
        ["pending", "confirmed", "processing"].includes(getStatus(order))
      ).length,
      received: orders.filter((order) => getStatus(order) === "received").length,
      cancelled: orders.filter((order) => getStatus(order) === "cancelled").length,
    }),
    [orders]
  );

  const handleStatusUpdate = async (reference, status) => {
    const success = await updateOrder(reference, status);

    if (success) {
      setSelectedOrder((current) =>
        current && getReference(current) === reference
          ? { ...current, status }
          : current
      );
    }
  };

  const handleDelete = async (reference) => {
    const success = await deleteOrder(reference);
    if (success) setSelectedOrder(null);
  };

  const activeTabInfo = TABS.find((tab) => tab.id === activeTab);

  return (
    <div className="min-h-screen bg-[#111110] px-4 py-7 text-[#EEE9DF] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Page heading */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-white">Orders</h1>
            <p className="mt-2 text-sm text-gray-500">
              Manage customer orders and track their progress.
            </p>
          </div>

          <button
            type="button"
            onClick={refreshOrders}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 border border-gray-800 px-4 py-2.5 text-sm text-gray-300 transition hover:border-[#C5A46D] hover:text-[#E0C18B] disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Compact overview */}
        <div className="mb-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-gray-800 py-4">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <ShoppingBag size={16} className="text-[#C5A46D]" />
            Total orders:
            <span className="font-semibold text-white">{tabCounts.all}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Clock3 size={16} className="text-[#C5A46D]" />
            Processing:
            <span className="font-semibold text-white">{tabCounts.processing}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-400">
            <CheckCircle2 size={16} className="text-[#C5A46D]" />
            Received:
            <span className="font-semibold text-white">{tabCounts.received}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Ban size={16} className="text-[#C5A46D]" />
            Cancelled:
            <span className="font-semibold text-white">{tabCounts.cancelled}</span>
          </div>
        </div>

        {/* Navigation */}
        <div className="mb-6 border-b border-gray-800">
          <div className="-mb-px flex gap-5 overflow-x-auto">
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex shrink-0 items-center gap-2 border-b-2 px-1 pb-4 text-sm transition ${
                    active
                      ? "border-[#C5A46D] font-medium text-[#E0C18B]"
                      : "border-transparent text-gray-500 hover:text-gray-300"
                  }`}
                >
                  <Icon size={16} />
                  {label}

                  <span
                    className={`px-2 py-0.5 text-xs ${
                      active
                        ? "bg-[#C5A46D]/15 text-[#E0C18B]"
                        : "bg-gray-900 text-gray-500"
                    }`}
                  >
                    {tabCounts[id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search */}
        <div className="mb-7">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#C5A46D]"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by order number, customer, email or phone..."
              className="w-full border border-gray-800 bg-[#191917] py-3.5 pl-11 pr-4 text-sm text-white outline-none placeholder:text-gray-600 focus:border-[#C5A46D]"
            />
          </div>
        </div>

        {/* Orders list */}
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                {activeTabInfo?.label}
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                {activeTab === "processing"
                  ? "Pending, confirmed and processing orders."
                  : activeTab === "received"
                  ? "Orders successfully received by customers."
                  : activeTab === "cancelled"
                  ? "Orders that have been cancelled."
                  : "All customer orders."}
              </p>
            </div>

            <span className="text-xs text-gray-500">
              {filteredOrders.length}{" "}
              {filteredOrders.length === 1 ? "order" : "orders"}
            </span>
          </div>

          {loading && orders.length === 0 ? (
            <div className="border-y border-gray-800 py-16 text-center">
              <RefreshCw
                size={24}
                className="mx-auto mb-3 animate-spin text-[#C5A46D]"
              />
              <p className="text-sm text-gray-400">Loading orders...</p>
            </div>
          ) : filteredOrders.length ? (
            <div className="border-y border-gray-800">
              {filteredOrders.map((order) => (
                <OrderRow
                  key={order.id || getReference(order)}
                  order={order}
                  onView={setSelectedOrder}
                />
              ))}
            </div>
          ) : (
            <div className="border-y border-gray-800 py-16 text-center">
              <ClipboardList
                size={30}
                className="mx-auto mb-4 text-[#C5A46D]/60"
              />

              <h3 className="text-sm font-medium text-gray-300">
                {search
                  ? "No matching orders found"
                  : `No ${activeTabInfo?.label.toLowerCase()} yet`}
              </h3>

              <p className="mt-2 text-xs text-gray-500">
                {search
                  ? "Try another search term."
                  : "Orders in this category will appear here."}
              </p>

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="mt-4 text-xs text-[#C5A46D] underline underline-offset-4 hover:text-[#E0C18B]"
                >
                  Clear search
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {selectedOrder && (
        <OrderDetailsModal
          key={selectedOrder.id || getReference(selectedOrder)}
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdateStatus={handleStatusUpdate}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
