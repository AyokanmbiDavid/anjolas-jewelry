
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, AlertCircle, X } from "lucide-react";
import { useAuth } from "./AuthContext";
import {
  getOrders,
  createOrderFromCart,
  updateOrderStatus as saveOrderStatus,
  deleteOrder as removeOrder,
} from "../services/orderService";

const OrderContext = createContext(null);

const validStatuses = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export function OrderProvider({ children }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const notify = useCallback((type, message) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshOrders = useCallback(async () => {
    if (!user?.id) {
      setOrders([]);
      setOrdersLoading(false);
      return [];
    }

    setOrdersLoading(true);
    try {
      const result = await getOrders();
      setOrders(result);
      return result;
    } catch (error) {
      console.error("Could not load orders:", error);
      notify("error", error.message || "Could not load orders.");
      return [];
    } finally {
      setOrdersLoading(false);
    }
  }, [user?.id, notify]);

  useEffect(() => {
    refreshOrders();
  }, [refreshOrders]);

  const addOrder = async (details) => {
    try {
      const order = await createOrderFromCart(details);
      await refreshOrders();
      notify("success", "Your order has been created successfully.");
      return order;
    } catch (error) {
      console.error("Could not create order:", error);
      notify("error", error.message || "Could not create your order.");
      throw error;
    }
  };

  const updateOrder = async (reference, updates) => {
    if (!reference || !updates || typeof updates !== "object") {
      notify("error", "Could not update this order.");
      return false;
    }

    try {
      if (updates.status) {
        await saveOrderStatus(reference, updates.status);
      } else {
        throw new Error("There are no supported order changes.");
      }

      await refreshOrders();
      notify("success", "Order updated successfully.");
      return true;
    } catch (error) {
      console.error("Could not update order:", error);
      notify("error", error.message || "Could not update this order.");
      return false;
    }
  };

  const handleUpdateOrderStatus = (reference, status) => {
    const normalizedStatus = String(status || "").toLowerCase().trim();

    if (!validStatuses.includes(normalizedStatus)) {
      notify("error", `Invalid order status: ${status}`);
      return Promise.resolve(false);
    }

    return updateOrder(reference, { status: normalizedStatus });
  };

  const deleteOrder = async (reference) => {
    try {
      await removeOrder(reference);
      await refreshOrders();
      notify("success", "Order deleted successfully.");
      return true;
    } catch (error) {
      console.error("Could not delete order:", error);
      notify("error", error.message || "Could not delete this order.");
      return false;
    }
  };

  const getOrder = (reference) =>
    orders.find((order) => order.reference === reference);

  const value = {
    orders,
    ordersLoading,
    refreshOrders,
    addOrder,
    createOrderFromCart: addOrder,
    updateOrder,
    updateOrderStatus: handleUpdateOrderStatus,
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
  if (!context) throw new Error("useOrders must be used inside OrderProvider");
  return context;
}
