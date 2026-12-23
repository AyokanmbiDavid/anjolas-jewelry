
import { createContext, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, AlertCircle, X } from "lucide-react";

const OrderContext = createContext(null);
const ORDERS_KEY = "anjola-orders";

export function OrderProvider({ children }) {
  const [orders, setOrders] = useState(() => {
    try {
      const savedOrders = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
      return Array.isArray(savedOrders) ? savedOrders : [];
    } catch (error) {
      console.error("Could not load orders:", error);
      return [];
    }
  });

  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch (error) {
      console.error("Could not save orders:", error);
      setToast({ type: "error", message: "Could not save orders." });
    }
  }, [orders]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key !== ORDERS_KEY) return;

      try {
        const updatedOrders = JSON.parse(event.newValue || "[]");
        setOrders(Array.isArray(updatedOrders) ? updatedOrders : []);
      } catch (error) {
        console.error("Could not sync orders:", error);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const notify = (type, message) => {
    setToast({ type, message });
  };

  const addOrder = (newOrder) => {
    if (!newOrder || typeof newOrder !== "object") {
      notify("error", "Invalid order details.");
      return false;
    }

    const order = {
      ...newOrder,
      reference: newOrder.reference || `ANJ-${Date.now()}`,
      status: newOrder.status || "Pending",
      date: newOrder.date || new Date().toISOString(),
    };

    setOrders((current) => {
      const alreadyExists = current.some(
        (item) => item.reference === order.reference
      );

      if (alreadyExists) return current;
      return [order, ...current];
    });

    notify("success", "Order added successfully.");
    return order;
  };

  const updateOrder = (reference, updates) => {
    if (!reference || !updates || typeof updates !== "object") {
      notify("error", "Could not update this order.");
      return false;
    }

    const exists = orders.some((order) => order.reference === reference);

    if (!exists) {
      notify("error", "Order could not be found.");
      return false;
    }

    setOrders((current) =>
      current.map((order) =>
        order.reference === reference ? { ...order, ...updates } : order
      )
    );

    notify("success", "Order updated successfully.");
    return true;
  };

  const updateOrderStatus = (reference, status) => {
    const validStatuses = ["Pending", "Confirmed", "Processing", "Received"];

    if (!validStatuses.includes(status)) {
      notify("error", "Invalid order status.");
      return false;
    }

    return updateOrder(reference, { status });
  };

  const deleteOrder = (reference) => {
    const exists = orders.some((order) => order.reference === reference);

    if (!exists) {
      notify("error", "Order could not be found.");
      return false;
    }

    setOrders((current) =>
      current.filter((order) => order.reference !== reference)
    );

    notify("success", "Order deleted successfully.");
    return true;
  };

  const getOrder = (reference) =>
    orders.find((order) => order.reference === reference);

  const value = {
    orders,
    setOrders,
    addOrder,
    updateOrder,
    updateOrderStatus,
    deleteOrder,
    getOrder,
  };

  return (
    <OrderContext.Provider value={value}>
      {children}

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: 20 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: -20, x: 20 }}
            transition={{ duration: 0.25 }}
            className={`fixed right-4 top-4 z-[200] flex max-w-[calc(100vw-2rem)] items-center gap-3 border bg-luxury-card px-4 py-4 shadow-xl sm:right-6 sm:top-6 ${
              toast.type === "success"
                ? "border-luxury-gold/50"
                : "border-red-400/50"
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
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrderContext);

  if (!context) {
    throw new Error("useOrders must be used inside OrderProvider");
  }

  return context;
}
