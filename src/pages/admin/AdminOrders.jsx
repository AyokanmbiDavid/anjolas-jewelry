
import { useMemo, useState } from "react";
import { Search, ShoppingBag, Clock, PackageCheck, XCircle } from "lucide-react";
import { useOrders } from "../../context/OrderContext";

const statuses = ["pending", "confirmed", "processing", "shipped", "delivered"];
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
const formatPrice = (amount) => new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
}).format(Number(amount) || 0);
const formatDate = (date) => {
  if (!date) return "Date unavailable";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? date : parsed.toLocaleDateString("en-NG", {
    day: "numeric", month: "short", year: "numeric",
  });
};

export default function AdminOrders() {
  const { orders = [], updateOrderStatus } = useOrders();
  const [activeTab, setActiveTab] = useState("Ongoing");
  const [search, setSearch] = useState("");
  const normalizedOrders = useMemo(() => orders.map(order => ({
    ...order,
    status: String(order.status || "pending").toLowerCase(),
  })), [orders]);

  const ongoingOrders = normalizedOrders.filter(order =>
    !["delivered", "cancelled"].includes(order.status)
  );
  const processedOrders = normalizedOrders.filter(order =>
    ["delivered", "cancelled"].includes(order.status)
  );

  const displayedOrders = (activeTab === "Ongoing" ? ongoingOrders : processedOrders)
    .filter(order => {
      const reference = String(order.reference || "").toLowerCase();
      const customer = String(
        typeof order.customer === "object"
          ? order.customer?.name || order.customerName || ""
          : order.customer || order.customerName || ""
      ).toLowerCase();
      return reference.includes(search.toLowerCase()) || customer.includes(search.toLowerCase());
    });

  const handleStatusChange = async (reference, nextStatus) => {
    if (!reference || !nextStatus) return;
    try {
      await updateOrderStatus(reference, nextStatus);
    } catch (error) {
      console.error("Could not update order status:", error);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[3px] text-luxury-gold">Store Management</p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl">Orders</h1>
        <p className="mt-2 text-sm text-luxury-muted">Manage and track customer orders.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { title: "All Orders", value: normalizedOrders.length, icon: ShoppingBag },
          { title: "Ongoing", value: ongoingOrders.length, icon: Clock },
          { title: "Processed", value: processedOrders.length, icon: PackageCheck },
        ].map(({ title, value, icon: Icon }) => (
          <div key={title} className="border border-luxury-gold/20 bg-luxury-surface p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-luxury-muted">{title}</p>
              <Icon size={21} className="text-luxury-gold" />
            </div>
            <p className="mt-4 text-3xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="border border-luxury-gold/20 bg-luxury-surface p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex border-b border-luxury-gold/20">
            {["Ongoing", "Processed"].map(tab => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`border-b-2 px-5 py-3 text-sm ${
                  activeTab === tab
                    ? "border-luxury-gold text-luxury-gold"
                    : "border-transparent text-luxury-muted"
                }`}
              >
                {tab} ({tab === "Ongoing" ? ongoingOrders.length : processedOrders.length})
              </button>
            ))}
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-muted" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search orders..."
              className="w-full border border-luxury-gold/20 bg-luxury-bg py-3 pl-10 pr-4 text-sm outline-none focus:border-luxury-gold"
            />
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {displayedOrders.map((order, index) => {
            const status = statusLabels[order.status] ? order.status : "pending";
            const currentIndex = statuses.indexOf(status);
            const customerName = typeof order.customer === "object"
              ? order.customer?.name || order.customerName || "Customer"
              : order.customer || order.customerName || "Customer";
            const isCancelled = status === "cancelled";

            return (
              <div key={order.id || order.reference || index} className="border border-luxury-gold/20 bg-luxury-bg p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <p className="text-xs text-luxury-muted">Order Reference</p>
                    <h3 className="mt-1 font-semibold text-luxury-gold">
                      {order.reference || "Reference unavailable"}
                    </h3>
                    <p className="mt-2 text-sm">{customerName}</p>
                    <p className="mt-1 text-xs text-luxury-muted">{formatDate(order.date)}</p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-lg font-semibold">{formatPrice(order.total)}</p>
                    <span className={`mt-2 inline-block border px-3 py-1 text-xs ${statusStyles[status] || statusStyles.pending}`}>
                      {statusLabels[status] || "Pending"}
                    </span>
                  </div>
                </div>

                {!isCancelled && status !== "delivered" && (
                  <div className="mt-6 flex flex-wrap gap-2 border-t border-luxury-gold/10 pt-5">
                    {currentIndex > 0 && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(order.reference, statuses[currentIndex - 1])}
                        className="border border-luxury-border px-4 py-2 text-sm text-luxury-cream transition hover:border-luxury-gold"
                      >
                        Revert to {statusLabels[statuses[currentIndex - 1]]}
                      </button>
                    )}
                    {currentIndex < statuses.length - 1 && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(order.reference, statuses[currentIndex + 1])}
                        className="bg-luxury-gold px-4 py-2 text-sm text-luxury-bg transition hover:bg-luxury-goldLight"
                      >
                        Move to {statusLabels[statuses[currentIndex + 1]]}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm("Are you sure you want to cancel this order?")) {
                          handleStatusChange(order.reference, "cancelled");
                        }
                      }}
                      className="flex items-center gap-2 border border-red-400/30 px-4 py-2 text-sm text-red-400 transition hover:bg-red-400/10"
                    >
                      <XCircle size={15} /> Cancel Order
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {displayedOrders.length === 0 && (
            <div className="py-12 text-center">
              <PackageCheck size={35} className="mx-auto mb-4 text-luxury-gold" />
              <p className="text-sm text-luxury-cream">No {activeTab.toLowerCase()} orders found.</p>
              <p className="mt-2 text-xs text-luxury-muted">Orders placed by customers will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
