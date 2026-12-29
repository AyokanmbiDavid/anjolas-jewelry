
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, AlertCircle, X } from "lucide-react";
import { useAuth } from "./AuthContext";
import {
  getOrders,
  getCustomerOrders,
  getCustomerOrder,
  createOrderFromCart,
  updateOrderStatus,
  deleteOrder as deleteOrderService,
} from "../services/orderService";

const OrderContext = createContext(null);

export function OrderProvider({ children }) {
  const { user, profile } = useAuth();

  const [orders, setOrders] = useState([]);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const role =
    profile?.role ||
    user?.profile?.role ||
    user?.role ||
    user?.user_metadata?.role ||
    "user";

  const userId = user?.id;

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    window.clearTimeout(showToast.timeout);
    showToast.timeout = window.setTimeout(() => setToast(null), 3500);
  }, []);

  const refreshOrders = useCallback(async () => {
    if (!userId || role !== "admin") {
      setOrders([]);
      return [];
    }

    setLoading(true);

    try {
      const result = await getOrders();
      setOrders(result);
      return result;
    } catch (error) {
      console.error("Admin orders loading error:", error);
      showToast(error.message || "Could not load orders.", "error");
      return [];
    } finally {
      setLoading(false);
    }
  }, [userId, role, showToast]);

  const refreshCustomerOrders = useCallback(async () => {
    if (!userId) {
      setCustomerOrders([]);
      return [];
    }

    setLoading(true);

    try {
      const result = await getCustomerOrders(userId);
      setCustomerOrders(result);
      return result;
    } catch (error) {
      console.error("Customer orders loading error:", error);
      showToast(error.message || "Could not load your orders.", "error");
      return [];
    } finally {
      setLoading(false);
    }
  }, [userId, showToast]);

  const refresh = useCallback(() => {
    return role === "admin" ? refreshOrders() : refreshCustomerOrders();
  }, [role, refreshOrders, refreshCustomerOrders]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addOrder = useCallback(async (details) => {
    try {
      const newOrder = await createOrderFromCart(details);

      if (role === "admin") {
        setOrders((previous) => [newOrder, ...previous]);
      } else {
        setCustomerOrders((previous) => [newOrder, ...previous]);
      }

      showToast("Your order has been placed successfully.");
      return newOrder;
    } catch (error) {
      showToast(error.message || "Could not place your order.", "error");
      throw error;
    }
  }, [role, showToast]);

  const handleUpdateOrderStatus = useCallback(async (reference, status) => {
    try {
      await updateOrderStatus(reference, status);

      setOrders((previous) =>
        previous.map((order) =>
          order.reference === reference ? { ...order, status } : order
        )
      );

      setCustomerOrders((previous) =>
        previous.map((order) =>
          order.reference === reference ? { ...order, status } : order
        )
      );

      showToast("Order status updated.");
      return true;
    } catch (error) {
      showToast(error.message || "Could not update order status.", "error");
      return false;
    }
  }, [showToast]);

  const handleDeleteOrder = useCallback(async (reference) => {
    try {
      await deleteOrderService(reference);

      setOrders((previous) =>
        previous.filter((order) => order.reference !== reference)
      );

      setCustomerOrders((previous) =>
        previous.filter((order) => order.reference !== reference)
      );

      showToast("Order deleted.");
      return true;
    } catch (error) {
      showToast(error.message || "Could not delete order.", "error");
      return false;
    }
  }, [showToast]);

  const getOrder = useCallback((reference) => {
    return orders.find((order) => order.reference === reference) ||
      customerOrders.find((order) => order.reference === reference) ||
      null;
  }, [orders, customerOrders]);

  const getMyOrder = useCallback(async (reference) => {
    if (!userId) return null;

    try {
      const existing = customerOrders.find(
        (order) => order.reference === reference
      );

      if (existing) return existing;

      return await getCustomerOrder(reference, userId);
    } catch (error) {
      console.error("Single customer order loading error:", error);
      showToast(error.message || "Could not load this order.", "error");
      return null;
    }
  }, [userId, customerOrders, showToast]);

  const value = useMemo(() => ({
    orders,
    customerOrders,
    loading,
    ordersLoading: loading,
    addOrder,
    updateOrder: handleUpdateOrderStatus,
    updateOrderStatus: handleUpdateOrderStatus,
    handleUpdateOrderStatus,
    deleteOrder: handleDeleteOrder,
    getOrder,
    getMyOrder,
    refreshOrders,
    refreshCustomerOrders,
    refresh,
    showToast,
  }), [
    orders,
    customerOrders,
    loading,
    addOrder,
    handleUpdateOrderStatus,
    handleDeleteOrder,
    getOrder,
    getMyOrder,
    refreshOrders,
    refreshCustomerOrders,
    refresh,
    showToast,
  ]);

  return (
    <OrderContext.Provider value={value}>
      {children}

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed right-4 top-4 z-[100] flex max-w-sm items-center gap-3 border border-luxury-border bg-luxury-card px-5 py-4 shadow-2xl"
          >
            {toast.type === "error" ? (
              <AlertCircle className="shrink-0 text-red-400" size={20} />
            ) : (
              <CheckCircle className="shrink-0 text-luxury-gold" size={20} />
            )}

            <p className="flex-1 text-sm text-luxury-cream">
              {toast.message}
            </p>

            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-luxury-muted transition hover:text-luxury-cream"
              aria-label="Close notification"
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
    throw new Error("useOrders must be used inside OrderProvider.");
  }

  return context;
}
