
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Package, ShoppingBag, MessageCircle, Clock, CheckCircle } from "lucide-react";
import { STORE_SETTINGS } from "../../config/store";
import { useOrders } from "../../context/OrderContext";

const statuses = ["Pending", "Confirmed", "Processing", "Received"];

const statusStyles = {
  Pending: "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
  Confirmed: "text-blue-400 border-blue-400/30 bg-blue-400/10",
  Processing: "text-purple-400 border-purple-400/30 bg-purple-400/10",
  Received: "text-green-400 border-green-400/30 bg-green-400/10",
};

const formatPrice = (amount) => new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
}).format(amount || 0);

export default function MyOrders() {
  const { orders } = useOrders();
  const [activeTab, setActiveTab] = useState("Ongoing");

  const ongoingOrders = orders.filter((order) => order.status !== "Received");
  const processedOrders = orders.filter((order) => order.status === "Received");
  const displayedOrders = activeTab === "Ongoing" ? ongoingOrders : processedOrders;

  const contactSeller = (order) => {
    const message = `Hello Anjola's Jewelry, I want to ask about my order ${order.reference}.`;
    const url = `https://wa.me/${STORE_SETTINGS.whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-luxury-bg px-4 py-10 text-luxury-cream sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <Link to="/account" className="mb-8 inline-flex items-center gap-2 text-sm text-luxury-muted transition hover:text-luxury-gold">
          <ArrowLeft size={16} /> Back to My Account
        </Link>

        <div className="mb-10 border-b border-luxury-gold/20 pb-8">
          <p className="mb-3 text-xs uppercase tracking-[4px] text-luxury-gold">Your Shopping History</p>
          <h1 className="font-serif text-4xl sm:text-5xl">My Orders</h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-luxury-muted">
            View your purchases and track your orders from Anjola's Jewelry.
          </p>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-4 sm:max-w-md">
          <div className="border border-luxury-gold/20 bg-luxury-surface p-5">
            <Package size={22} className="mb-3 text-luxury-gold" />
            <p className="text-2xl font-semibold">{orders.length}</p>
            <p className="mt-1 text-xs text-luxury-muted">Total Orders</p>
          </div>

          <div className="border border-luxury-gold/20 bg-luxury-surface p-5">
            <Clock size={22} className="mb-3 text-luxury-gold" />
            <p className="text-2xl font-semibold">{ongoingOrders.length}</p>
            <p className="mt-1 text-xs text-luxury-muted">Ongoing Orders</p>
          </div>
        </div>

        <div className="mb-6 flex border-b border-luxury-gold/20">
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

        {displayedOrders.length === 0 ? (
          <div className="border border-luxury-gold/20 bg-luxury-surface px-6 py-16 text-center">
            <ShoppingBag size={42} className="mx-auto mb-5 text-luxury-gold" />
            <h2 className="font-serif text-2xl">No {activeTab} Orders</h2>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-luxury-muted">
              {activeTab === "Ongoing"
                ? "Your active orders will appear here."
                : "Your received orders will appear here."}
            </p>
            <Link
              to="/shop"
              className="mt-8 inline-flex border border-luxury-gold bg-luxury-gold px-8 py-3 text-xs font-semibold uppercase tracking-widest text-luxury-bg transition hover:bg-luxury-goldLight"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {displayedOrders.map((order, index) => {
              const status = statuses.includes(order.status) ? order.status : "Pending";
              const currentStep = statuses.indexOf(status);

              return (
                <div
                  key={order.reference || index}
                  className="border border-luxury-gold/20 bg-luxury-surface p-5 transition hover:border-luxury-gold/50 sm:p-7"
                >
                  <div className="flex flex-col justify-between gap-5 border-b border-luxury-gold/10 pb-5 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-luxury-muted">Order Reference</p>
                      <h3 className="mt-2 text-lg font-semibold text-luxury-gold">
                        {order.reference || "Order reference unavailable"}
                      </h3>
                      <p className="mt-2 text-xs text-luxury-muted">
                        {order.date
                          ? new Date(order.date).toLocaleDateString("en-NG", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })
                          : "Date unavailable"}
                      </p>
                    </div>

                    <span className={`inline-flex w-fit items-center gap-2 border px-4 py-2 text-xs uppercase tracking-wider ${statusStyles[status]}`}>
                      <Clock size={14} /> {status}
                    </span>
                  </div>

                  <div className="space-y-4 py-6">
                    {(order.items || []).map((item, itemIndex) => (
                      <div key={item.productId || item.id || itemIndex} className="flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="truncate text-sm">{item.name || item.title || "Jewelry item"}</p>
                          <p className="mt-1 text-xs text-luxury-muted">
                            Quantity: {item.quantity || 1}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm">
                          {formatPrice((item.price || 0) * (item.quantity || 1))}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-luxury-gold/10 py-6">
                    <p className="mb-5 text-xs uppercase tracking-widest text-luxury-muted">Order Progress</p>
                    <div className="grid grid-cols-4 gap-2">
                      {statuses.map((step, stepIndex) => {
                        const completed = currentStep >= stepIndex;

                        return (
                          <div key={step} className="text-center">
                            <div className={`mx-auto flex h-8 w-8 items-center justify-center border ${
                              completed
                                ? "border-luxury-gold bg-luxury-gold text-luxury-bg"
                                : "border-luxury-muted/30 text-luxury-muted"
                            }`}>
                              {completed ? <CheckCircle size={16} /> : <Clock size={16} />}
                            </div>
                            <p className={`mt-2 text-[10px] sm:text-xs ${
                              completed ? "text-luxury-gold" : "text-luxury-muted"
                            }`}>
                              {step}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-4 border-t border-luxury-gold/10 pt-5 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs text-luxury-muted">Order Total</p>
                      <p className="mt-1 text-xl font-semibold text-luxury-gold">
                        {formatPrice(order.total)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => contactSeller(order)}
                      className="inline-flex items-center justify-center gap-2 border border-luxury-gold/40 px-5 py-3 text-xs uppercase tracking-widest text-luxury-cream transition hover:border-luxury-gold hover:bg-luxury-gold hover:text-luxury-bg"
                    >
                      <MessageCircle size={16} /> Ask About Order
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
