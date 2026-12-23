
import { useState } from "react";
import { Search, ShoppingBag, Clock, PackageCheck } from "lucide-react";
import { useOrders } from "../../context/OrderContext";

const statuses = ["Pending", "Confirmed", "Processing", "Received"];

const formatPrice = (amount) => new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
}).format(amount || 0);

const statusStyles = {
  Pending: "border-yellow-400/30 text-yellow-400",
  Confirmed: "border-blue-400/30 text-blue-400",
  Processing: "border-purple-400/30 text-purple-400",
  Received: "border-green-400/30 text-green-400",
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function AdminOrders() {
  const { orders, updateOrderStatus } = useOrders();
  const [activeTab, setActiveTab] = useState("Ongoing");
  const [search, setSearch] = useState("");

  const ongoingOrders = orders.filter((order) => order.status !== "Received");
  const processedOrders = orders.filter((order) => order.status === "Received");

  const displayedOrders = (
    activeTab === "Ongoing" ? ongoingOrders : processedOrders
  ).filter((order) => {
    const reference = String(order.reference || "").toLowerCase();
    const customer = String(
      order.customer ||
      order.customerName ||
      order.customer?.name ||
      ""
    ).toLowerCase();

    return reference.includes(search.toLowerCase()) ||
      customer.includes(search.toLowerCase());
  });

  const handleStatusChange = (reference, direction) => {
    const order = orders.find((item) => item.reference === reference);

    if (!order) return;

    const currentIndex = statuses.indexOf(order.status || "Pending");
    const nextIndex = currentIndex + direction;

    if (nextIndex < 0 || nextIndex >= statuses.length) return;

    updateOrderStatus(reference, statuses[nextIndex]);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[3px] text-luxury-gold">
          Store Management
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl">Orders</h1>
        <p className="mt-2 text-sm text-luxury-muted">
          Manage and track customer orders.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { title: "All Orders", value: orders.length, icon: ShoppingBag },
          { title: "Ongoing", value: ongoingOrders.length, icon: Clock },
          { title: "Processed", value: processedOrders.length, icon: PackageCheck },
        ].map(({ title, value, icon: Icon }) => (
          <div
            key={title}
            className="border border-luxury-gold/20 bg-luxury-surface p-5"
          >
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
            {["Ongoing", "Processed"].map((tab) => (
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
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-muted"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search orders..."
              className="w-full border border-luxury-gold/20 bg-luxury-bg py-3 pl-10 pr-4 text-sm outline-none focus:border-luxury-gold"
            />
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {displayedOrders.map((order, index) => {
            const status = statuses.includes(order.status)
              ? order.status
              : "Pending";

            const currentIndex = statuses.indexOf(status);
            const customerName =
              order.customer?.name ||
              order.customer ||
              order.customerName ||
              "Customer";

            return (
              <div
                key={order.reference || index}
                className="border border-luxury-gold/20 bg-luxury-bg p-5"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <p className="text-xs text-luxury-muted">
                      Order Reference
                    </p>
                    <h3 className="mt-1 font-semibold text-luxury-gold">
                      {order.reference || "Reference unavailable"}
                    </h3>
                    <p className="mt-2 text-sm">{customerName}</p>
                    <p className="mt-1 text-xs text-luxury-muted">
                      {formatDate(order.date)}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-lg font-semibold">
                      {formatPrice(order.total)}
                    </p>
                    <span
                      className={`mt-2 inline-block border px-3 py-1 text-xs ${statusStyles[status]}`}
                    >
                      {status}
                    </span>
                  </div>
                </div>

                <div className="mt-6 border-t border-luxury-gold/10 pt-5">
                  <div className="flex flex-wrap gap-2">
                    {currentIndex > 0 && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(order.reference, -1)}
                        className="border border-luxury-border px-4 py-2 text-sm text-luxury-cream transition hover:border-luxury-gold"
                      >
                        Revert to {statuses[currentIndex - 1]}
                      </button>
                    )}

                    {currentIndex < statuses.length - 1 && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(order.reference, 1)}
                        className="bg-luxury-gold px-4 py-2 text-sm text-luxury-bg transition hover:bg-luxury-goldLight"
                      >
                        Move to {statuses[currentIndex + 1]}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {displayedOrders.length === 0 && (
            <div className="py-12 text-center">
              <PackageCheck
                size={35}
                className="mx-auto mb-4 text-luxury-gold"
              />
              <p className="text-sm text-luxury-cream">
                No {activeTab.toLowerCase()} orders found.
              </p>
              <p className="mt-2 text-xs text-luxury-muted">
                Orders placed by customers will appear here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
