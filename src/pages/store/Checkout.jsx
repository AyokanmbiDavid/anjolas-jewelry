import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft, Check, ChevronRight, MapPin, MessageCircle,
  Package, ShoppingBag, Truck, X, AlertCircle
} from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import { useCart } from "../../context/CartContext";
import { useOrders } from "../../context/OrderContext";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../services/supabaseClient";

const money = (value) => `₦${Number(value || 0).toLocaleString("en-NG")}`;

const getItemName = (item) =>
  item.product_name || item.productName || item.name ||
  item.title || item.product?.name || "Product";

const getItemPrice = (item) =>
  Number(item.unit_price ?? item.unitPrice ?? item.price ?? item.product?.price ?? 0);

const getItemQuantity = (item) => Math.max(1, Number(item.quantity || 1));

const getItemProductId = (item) =>
  item.product_id || item.productId || item.product?.id || "";

export default function Checkout() {
  const navigate = useNavigate();
  const { products = [], loadingProducts } = useProducts();
  const { cart = [], clearCart, cartLoading } = useCart();
  const { addOrder } = useOrders();
  const { user, profile } = useAuth();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [sellerWhatsApp, setSellerWhatsApp] = useState("");
  const [sellerNumberLoading, setSellerNumberLoading] = useState(true);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = (message, type = "success") => {
    setToast({ message, type });
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => () => window.clearTimeout(notify.timer), []);

  const items = useMemo(() => cart.map((cartItem) => {
    const product = products.find(
      (item) => String(item.id) === String(cartItem.productId)
    );
    return product ? { ...product, quantity: Number(cartItem.quantity || 1) } : null;
  }).filter(Boolean), [cart, products]);

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.quantity, 0
  );

  const savings = items.reduce((sum, item) => {
    const compare = Number(item.compareAtPrice || 0);
    const price = Number(item.price || 0);
    return sum + (compare > price ? (compare - price) * item.quantity : 0);
  }, 0);

  const fullName = profile?.full_name ||
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
    user?.user_metadata?.full_name || "";

  const email = user?.email || "";

  useEffect(() => {
    let mounted = true;

    const loadAddresses = async () => {
      if (!user?.id) {
        if (mounted) setAddressesLoading(false);
        return;
      }

      setAddressesLoading(true);

      try {
        const { data, error } = await supabase
          .from("addresses")
          .select("*")
          .eq("user_id", user.id)
          .order("is_default", { ascending: false })
          .order("created_at", { ascending: false });

        if (error) throw error;

        if (mounted) {
          const savedAddresses = data || [];
          setAddresses(savedAddresses);
          const defaultAddress = savedAddresses.find((item) => item.is_default) || savedAddresses[0];
          setSelectedAddress(defaultAddress?.id || "");
        }
      } catch (error) {
        console.error("Address loading error:", error);
        if (mounted) notify("Could not load your saved addresses.", "error");
      } finally {
        if (mounted) setAddressesLoading(false);
      }
    };

    loadAddresses();
    return () => { mounted = false; };
  }, [user?.id]);

  useEffect(() => {
    let mounted = true;

    const loadSellerNumber = async () => {
      setSellerNumberLoading(true);

      try {
        const { data, error } = await supabase
          .from("store_settings")
          .select("whatsapp_number")
          .eq("id", "main")
          .single();

        if (error) throw error;

        if (mounted) {
          setSellerWhatsApp(String(data?.whatsapp_number || "").replace(/\D/g, ""));
        }
      } catch (error) {
        console.error("Seller WhatsApp loading error:", error);
        if (mounted) {
          setSellerWhatsApp("");
          notify("The store WhatsApp number could not be loaded.", "error");
        }
      } finally {
        if (mounted) setSellerNumberLoading(false);
      }
    };

    loadSellerNumber();
    return () => { mounted = false; };
  }, []);

  const address = addresses.find((item) => item.id === selectedAddress);

  const phone = profile?.phone || address?.phone || user?.user_metadata?.phone || "";

  const addressText = (item) => {
    if (!item) return "";
    return [
      item.address_line1, item.address_line2, item.city,
      item.state, item.postal_code, item.country
    ].filter(Boolean).join(", ");
  };

  const hasStockIssue = items.some(
    (item) => Number(item.stock || 0) < item.quantity || !item.isActive
  );

  const buildOrderMessage = (order, reference) => {
    const databaseItems = Array.isArray(order.items) ? order.items : [];

    const orderItems = databaseItems.length
      ? databaseItems.map((orderItem, index) => {
          const productId = getItemProductId(orderItem);
          const matchingCartItem = items.find(
            (item) => String(item.id) === String(productId)
          ) || items[index];

          return {
            name: getItemName(orderItem) !== "Product"
              ? getItemName(orderItem)
              : matchingCartItem?.name || "Product",
            price: getItemPrice(orderItem) || Number(matchingCartItem?.price || 0),
            quantity: getItemQuantity(orderItem)
          };
        })
      : items.map((item) => ({
          name: item.name || "Product",
          price: Number(item.price || 0),
          quantity: Number(item.quantity || 1)
        }));

    const orderReference = order.reference || order.order_number || reference;
    const orderSubtotal = Number(order.subtotal ?? subtotal);
    const deliveryFee = Number(order.delivery_fee ?? 0);
    const orderTotal = Number(order.total ?? orderSubtotal + deliveryFee);

    return [
      "Hello Anjola's Jewelry,",
      "",
      "I have placed an order on your website.",
      `Order reference: ${orderReference}`,
      "",
      "ORDER DETAILS",
      ...orderItems.map((item) =>
        `${item.name} x ${item.quantity} — ${money(item.price * item.quantity)}`
      ),
      "",
      `Subtotal: ${money(orderSubtotal)}`,
      `Delivery fee: ${deliveryFee ? money(deliveryFee) : "To be confirmed"}`,
      `Total: ${money(orderTotal)}`,
      "",
      "DELIVERY DETAILS",
      `Name: ${fullName}`,
      `Phone: ${phone}`,
      `Email: ${email}`,
      `Address: ${addressText(address)}`,
      "",
      "Please confirm my order and provide payment instructions. Thank you."
    ].join("\n");
  };

  const placeOrder = async () => {
    if (placingOrder) return;

    if (!user) {
      notify("Please log in to continue.", "error");
      navigate("/login");
      return;
    }

    if (!items.length) {
      notify("Your bag is empty.", "error");
      return;
    }

    if (!address) {
      notify("Please select a delivery address.", "error");
      return;
    }

    if (!sellerWhatsApp) {
      notify("The store WhatsApp number is unavailable. Please contact the store.", "error");
      return;
    }

    if (!fullName || !email || !phone) {
      notify("Please complete your profile contact details first.", "error");
      return;
    }

    if (hasStockIssue) {
      notify("Some items are unavailable or exceed available stock.", "error");
      return;
    }

    setPlacingOrder(true);

    try {
      const reference = `AJ-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

      const order = await addOrder({
        reference,
        fullName,
        email,
        phone,
        customerName: fullName,
        customerEmail: email,
        customerPhone: phone,
        address: addressText(address),
        deliveryAddress: addressText(address),
        city: address.city || "",
        deliveryCity: address.city || "",
        state: address.state || "",
        deliveryState: address.state || "",
        deliveryNote: ""
      });

      if (!order) throw new Error("The order could not be created.");

      const orderMessage = buildOrderMessage(order, reference);
      const whatsappUrl = `https://wa.me/${sellerWhatsApp}?text=${encodeURIComponent(orderMessage)}`;

      try {
        await clearCart();
      } catch (cartError) {
        console.error("Cart refresh after order error:", cartError);
      }

      window.location.assign(whatsappUrl);
    } catch (error) {
      console.error("Checkout error:", error);
      notify(error?.message || "Something went wrong while placing your order.", "error");
      setPlacingOrder(false);
      setShowConfirmation(false);
    }
  };

  if (cartLoading || loadingProducts) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-luxury-bg text-luxury-gold">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin border-2 border-luxury-gold/20 border-t-luxury-gold" />
          <p className="mt-4 text-xs uppercase tracking-widest">Loading your checkout...</p>
        </div>
      </main>
    );
  }

  if (!items.length) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-luxury-bg px-5 text-luxury-cream">
        <ShoppingBag size={38} className="mb-4 text-luxury-gold" />
        <h1 className="font-display text-3xl">Your bag is empty</h1>
        <p className="mt-3 text-sm text-luxury-muted">Add something beautiful before checking out.</p>
        <Link
          to="/shop"
          className="mt-7 border border-luxury-gold px-6 py-3 text-xs uppercase tracking-widest text-luxury-gold transition hover:bg-luxury-gold hover:text-black"
        >
          Continue Shopping
        </Link>
      </main>
    );
  }

  const requirements = [
    ["Delivery address", !!address],
    ["Customer name", !!fullName],
    ["Phone number", !!phone],
    ["Email address", !!email],
    ["Store WhatsApp number", !!sellerWhatsApp],
    ["Address loading complete", !addressesLoading],
    ["WhatsApp loading complete", !sellerNumberLoading],
    ["Stock available", !hasStockIssue]
  ];

  const canPlaceOrder = !!address && !!fullName && !!phone && !!email &&
    !!sellerWhatsApp && !addressesLoading && !sellerNumberLoading &&
    !hasStockIssue && !placingOrder;

  return (
    <main className="min-h-screen bg-luxury-bg px-4 py-7 text-luxury-cream sm:px-7 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-[10px] uppercase tracking-widest text-luxury-muted transition hover:text-luxury-gold"
        >
          <ArrowLeft size={14} /> Back to bag
        </Link>

        <div className="mb-7 mt-7 border-b border-luxury-border pb-5">
          <p className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold">
            Anjola's Jewelry
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl">Checkout</h1>
          <p className="mt-2 text-xs text-luxury-muted">
            Review your order and confirm your delivery details.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
          <section className="space-y-5">
            <div className="border border-luxury-border bg-luxury-card p-4 sm:p-5">
              <div className="mb-4 flex items-center gap-2">
                <Package size={17} className="text-luxury-gold" />
                <h2 className="font-display text-xl">Contact Information</h2>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ["Full name", fullName],
                  ["Phone number", phone],
                  ["Email address", email]
                ].map(([label, value]) => (
                  <div key={label} className="border border-luxury-border bg-luxury-bg p-3">
                    <p className="text-[9px] uppercase tracking-widest text-luxury-muted">{label}</p>
                    <p className="mt-1 break-words text-xs">{value || "Not provided"}</p>
                  </div>
                ))}
              </div>

              {(!fullName || !phone || !email) && (
                <p className="mt-3 text-xs text-red-400">
                  Complete your profile contact details before placing your order.
                </p>
              )}
            </div>

            <div className="border border-luxury-border bg-luxury-card p-4 sm:p-5">
              <div className="mb-4 flex items-center gap-2">
                <MapPin size={17} className="text-luxury-gold" />
                <h2 className="font-display text-xl">Delivery Address</h2>
              </div>

              {addressesLoading ? (
                <p className="text-xs text-luxury-muted">Loading your saved addresses...</p>
              ) : addresses.length ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {addresses.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedAddress(item.id)}
                      className={`border p-3 text-left transition ${
                        selectedAddress === item.id
                          ? "border-luxury-gold bg-luxury-gold/5"
                          : "border-luxury-border hover:border-luxury-gold/50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-medium">
                            {item.label || "Delivery address"}
                          </p>
                          {item.is_default && (
                            <span className="mt-1 inline-block text-[9px] uppercase tracking-widest text-luxury-gold">
                              Default
                            </span>
                          )}
                          <p className="mt-2 text-[10px] leading-5 text-luxury-muted">
                            {addressText(item)}
                          </p>
                          {item.recipient_name && (
                            <p className="mt-1 text-[10px] text-luxury-muted">{item.recipient_name}</p>
                          )}
                          {item.phone && (
                            <p className="mt-1 text-[10px] text-luxury-muted">{item.phone}</p>
                          )}
                        </div>
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center border ${
                          selectedAddress === item.id
                            ? "border-luxury-gold bg-luxury-gold text-black"
                            : "border-luxury-border"
                        }`}>
                          {selectedAddress === item.id && <Check size={12} />}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="border border-luxury-border p-4">
                  <p className="text-xs text-luxury-muted">You have not saved a delivery address yet.</p>
                  <Link to="/account" className="mt-3 inline-flex items-center gap-1 text-[10px] uppercase tracking-widest text-luxury-gold">
                    Add an address <ChevronRight size={13} />
                  </Link>
                </div>
              )}

              {addresses.length > 0 && (
                <Link
                  to="/account"
                  className="mt-4 inline-flex items-center gap-1 text-[10px] uppercase tracking-widest text-luxury-gold hover:text-luxury-cream"
                >
                  Manage saved addresses <ChevronRight size={13} />
                </Link>
              )}
            </div>

            <div className="border border-luxury-border bg-luxury-card p-4 sm:p-5">
              <div className="mb-3 flex items-center gap-2">
                <MessageCircle size={17} className="text-luxury-gold" />
                <h2 className="font-display text-xl">Payment & Confirmation</h2>
              </div>
              <p className="text-xs leading-6 text-luxury-muted">
                After placing your order, WhatsApp will open with your order details.
                The store will confirm your order and provide payment instructions.
              </p>
              <div className="mt-4 flex items-start gap-3 border border-luxury-border p-3">
                <Truck size={17} className="shrink-0 text-luxury-gold" />
                <p className="text-[10px] leading-5 text-luxury-muted">
                  Delivery arrangements and applicable fees will be confirmed with the store.
                </p>
              </div>
            </div>
          </section>

          <aside className="border border-luxury-border bg-luxury-card p-4 sm:p-5">
            <h2 className="font-display text-xl">Order Summary</h2>
            <p className="mt-1 text-[10px] text-luxury-muted">
              {items.length} {items.length === 1 ? "item" : "items"} in your bag
            </p>

            <div className="my-4 divide-y divide-luxury-border">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3 py-3">
                  <div className="h-16 w-14 shrink-0 overflow-hidden bg-luxury-bg">
                    {(item.image || item.images?.[0]) && (
                      <img
                        src={item.image || item.images[0]}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs">{item.name}</p>
                    <p className="mt-1 text-[10px] text-luxury-muted">Qty: {item.quantity}</p>
                    <p className="mt-2 text-xs text-luxury-gold">
                      {money(Number(item.price || 0) * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-luxury-border pt-4 text-xs">
              <div className="flex justify-between text-luxury-muted">
                <span>Subtotal</span><span>{money(subtotal)}</span>
              </div>
              {savings > 0 && (
                <div className="flex justify-between text-green-400">
                  <span>You save</span><span>-{money(savings)}</span>
                </div>
              )}
              <div className="flex justify-between text-luxury-muted">
                <span>Delivery</span><span>To be confirmed</span>
              </div>
              <div className="flex justify-between border-t border-luxury-border pt-4 text-sm">
                <span>Total</span>
                <span className="font-display text-xl text-luxury-gold">{money(subtotal)}</span>
              </div>
            </div>

            {hasStockIssue && (
              <div className="mt-4 flex gap-2 border border-red-500/30 p-3 text-[10px] text-red-400">
                <AlertCircle size={15} className="shrink-0" />
                One or more items are unavailable or exceed available stock.
              </div>
            )}

            <div className="mt-5 border-t border-luxury-border pt-4">
              <p className="mb-3 text-[9px] uppercase tracking-widest text-luxury-gold">
                Checkout requirements
              </p>
              <div className="space-y-2">
                {requirements.map(([label, passed]) => (
                  <div key={label} className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="text-luxury-muted">{label}</span>
                    <span className={passed ? "text-green-400" : "text-red-400"}>
                      {passed ? "Ready" : "Missing"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowConfirmation(true)}
              disabled={!canPlaceOrder}
              className="mt-5 flex w-full items-center justify-center gap-2 bg-luxury-gold px-4 py-4 text-[10px] font-semibold uppercase tracking-widest text-black transition hover:bg-luxury-goldLight disabled:cursor-not-allowed disabled:opacity-40"
            >
              Confirm Order <ChevronRight size={14} />
            </button>

            <p className="mt-3 text-center text-[10px] leading-5 text-luxury-muted">
              Your order will be saved before WhatsApp opens.
            </p>
          </aside>
        </div>
      </div>

      <AnimatePresence>
        {showConfirmation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            onClick={() => !placingOrder && setShowConfirmation(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md border border-luxury-border bg-luxury-card p-5 sm:p-7"
            >
              <div className="flex items-center justify-between">
                <p className="text-[10px] uppercase tracking-widest text-luxury-gold">
                  Final Confirmation
                </p>
                <button
                  type="button"
                  onClick={() => setShowConfirmation(false)}
                  disabled={placingOrder}
                  className="text-luxury-muted hover:text-luxury-cream"
                >
                  <X size={18} />
                </button>
              </div>

              <h3 className="mt-4 font-display text-2xl">Place your order?</h3>
              <p className="mt-3 text-xs leading-6 text-luxury-muted">
                Your order total is{" "}
                <span className="text-luxury-gold">{money(subtotal)}</span>.
                Your order will be saved and your bag cleared before WhatsApp opens.
              </p>

              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowConfirmation(false)}
                  disabled={placingOrder}
                  className="flex-1 border border-luxury-border px-3 py-3 text-[10px] uppercase tracking-widest hover:border-luxury-gold"
                >
                  Go Back
                </button>
                <button
                  type="button"
                  onClick={placeOrder}
                  disabled={placingOrder}
                  className="flex-1 bg-luxury-gold px-3 py-3 text-[10px] font-semibold uppercase tracking-widest text-black hover:bg-luxury-goldLight disabled:opacity-50"
                >
                  {placingOrder ? "Placing..." : "Place Order"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className={`fixed bottom-5 right-5 z-[70] flex max-w-sm items-center gap-3 border px-4 py-3 text-xs shadow-xl ${
              toast.type === "error"
                ? "border-red-500/40 bg-[#241515] text-red-300"
                : "border-luxury-gold/40 bg-luxury-card text-luxury-cream"
            }`}
          >
            {toast.type === "error"
              ? <AlertCircle size={17} />
              : <Check size={17} className="text-luxury-gold" />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}