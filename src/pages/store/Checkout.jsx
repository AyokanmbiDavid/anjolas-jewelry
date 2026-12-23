import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import { STORE_SETTINGS } from "../../config/store";

const money = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

const getSavings = (product) => {
  const originalPrice = Number(product.compareAtPrice);
  const currentPrice = Number(product.price);

  return originalPrice > currentPrice ? originalPrice - currentPrice : 0;
};

export default function Checkout() {
  const { products } = useProducts();

  const cart = (() => {
    try {
      return JSON.parse(localStorage.getItem("anjola-cart") || "[]");
    } catch {
      return [];
    }
  })();

  const items = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...product, quantity: item.quantity } : null;
    })
    .filter(Boolean);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const totalSavings = items.reduce(
    (total, item) => total + getSavings(item) * item.quantity,
    0
  );

  const originalSubtotal = subtotal + totalSavings;

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    deliveryNote: "",
  });

  const updateField = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const sendOrderToWhatsApp = (event) => {
    event.preventDefault();

    if (!items.length) return;

    const orderReference = `ANJ-${Date.now().toString().slice(-8)}`;

    const orderMessage = `
*NEW ORDER - ${STORE_SETTINGS.name}*

*Order Reference:* ${orderReference}

*CUSTOMER DETAILS*
Name: ${form.fullName}
Email: ${form.email}
Phone: ${form.phone}

*DELIVERY ADDRESS*
Address: ${form.address}
City: ${form.city}
State: ${form.state}
Delivery Note: ${form.deliveryNote || "None"}

*ORDER ITEMS*
${items
  .map((item, index) => {
    const savings = getSavings(item);

    return `${index + 1}. ${item.name}
Quantity: ${item.quantity}
Unit Price: ${money(item.price)}
${savings > 0 ? `Original Unit Price: ${money(item.compareAtPrice)}\nItem Savings: ${money(savings * item.quantity)}\n` : ""}Item Total: ${money(item.price * item.quantity)}`;
  })
  .join("\n\n")}

Original Subtotal: ${money(originalSubtotal)}
Total Savings: ${money(totalSavings)}
*SUBTOTAL AFTER SAVINGS: ${money(subtotal)}*

Delivery fee: To be agreed with seller.
*TOTAL BEFORE DELIVERY: ${money(subtotal)}*

Please confirm availability and provide payment and delivery instructions.

Thank you!
`;

    const whatsappUrl =
      `https://wa.me/${STORE_SETTINGS.whatsappNumber}?text=` +
      encodeURIComponent(orderMessage);

    window.location.assign(whatsappUrl);
  };

  const inputClass =
    "mt-2 w-full border border-luxury-border bg-luxury-card px-4 py-4 text-sm text-luxury-cream outline-none transition placeholder:text-luxury-muted focus:border-luxury-gold";

  if (!items.length) {
    return (
      <main className="min-h-screen bg-luxury-bg px-6 py-24 text-center text-luxury-cream">
        <h1 className="font-display text-3xl">Your bag is empty</h1>

        <Link
          to="/shop"
          className="mt-8 inline-block border border-luxury-gold bg-luxury-gold px-8 py-4 text-xs font-semibold tracking-widest text-luxury-bg"
        >
          EXPLORE COLLECTION
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-luxury-bg px-5 pb-20 pt-10 text-luxury-cream sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/cart"
          className="inline-flex items-center gap-3 text-xs uppercase tracking-widest text-luxury-muted hover:text-luxury-gold"
        >
          <ArrowLeft size={17} />
          Back to bag
        </Link>

        <div className="mb-10 mt-10 border-b border-luxury-border pb-7">
          <p className="text-xs uppercase tracking-[0.3em] text-luxury-gold">
            Almost yours
          </p>

          <h1 className="mt-3 font-display text-4xl sm:text-5xl">
            Checkout
          </h1>

          <p className="mt-3 text-sm text-luxury-muted">
            Enter your details and send your order directly to us on WhatsApp.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-[1fr_380px]">
          <form onSubmit={sendOrderToWhatsApp} className="space-y-10">
            <section>
              <h2 className="font-display text-2xl">
                Contact information
              </h2>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <label className="text-xs uppercase tracking-widest text-luxury-muted sm:col-span-2">
                  Full name
                  <input
                    required
                    name="fullName"
                    value={form.fullName}
                    onChange={updateField}
                    placeholder="Your full name"
                    className={inputClass}
                  />
                </label>

                <label className="text-xs uppercase tracking-widest text-luxury-muted">
                  Email address
                  <input
                    required
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={updateField}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </label>

                <label className="text-xs uppercase tracking-widest text-luxury-muted">
                  Phone number
                  <input
                    required
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={updateField}
                    placeholder="+234..."
                    className={inputClass}
                  />
                </label>
              </div>
            </section>

            <section>
              <h2 className="font-display text-2xl">
                Delivery address
              </h2>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <label className="text-xs uppercase tracking-widest text-luxury-muted sm:col-span-2">
                  Street address
                  <input
                    required
                    name="address"
                    value={form.address}
                    onChange={updateField}
                    placeholder="House number, street and area"
                    className={inputClass}
                  />
                </label>

                <label className="text-xs uppercase tracking-widest text-luxury-muted">
                  City
                  <input
                    required
                    name="city"
                    value={form.city}
                    onChange={updateField}
                    placeholder="Your city"
                    className={inputClass}
                  />
                </label>

                <label className="text-xs uppercase tracking-widest text-luxury-muted">
                  State
                  <input
                    required
                    name="state"
                    value={form.state}
                    onChange={updateField}
                    placeholder="Your state"
                    className={inputClass}
                  />
                </label>

                <label className="text-xs uppercase tracking-widest text-luxury-muted sm:col-span-2">
                  Delivery note (optional)
                  <textarea
                    name="deliveryNote"
                    value={form.deliveryNote}
                    onChange={updateField}
                    rows={3}
                    placeholder="Additional delivery instructions"
                    className={inputClass}
                  />
                </label>
              </div>
            </section>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-3 border border-luxury-gold bg-luxury-gold px-8 py-5 text-xs font-semibold tracking-[0.2em] text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold sm:w-auto"
            >
              <MessageCircle size={19} />
              SEND ORDER VIA WHATSAPP
              <ArrowRight size={17} />
            </button>

            <p className="text-xs leading-6 text-luxury-muted">
              Your WhatsApp conversation will open with your order details
              ready to send. Payment and delivery arrangements will be
              confirmed directly with the seller.
            </p>
          </form>

          <aside className="h-fit border border-luxury-border bg-luxury-card p-6 sm:p-8">
            <h2 className="font-display text-2xl">
              Your order
            </h2>

            <div className="mt-7 space-y-5">
              {items.map((item) => {
                const savings = getSavings(item);

                return (
                  <div
                    key={item.id}
                    className="flex gap-4 border-b border-luxury-border pb-5"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-20 w-16 object-cover"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="font-display text-base">
                        {item.name}
                      </p>

                      <p className="mt-1 text-xs text-luxury-muted">
                        Quantity: {item.quantity}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="text-sm text-luxury-gold">
                          {money(item.price * item.quantity)}
                        </span>

                        {savings > 0 && (
                          <span className="text-xs text-luxury-muted line-through">
                            {money(item.compareAtPrice * item.quantity)}
                          </span>
                        )}
                      </div>

                      {savings > 0 && (
                        <p className="mt-1 text-xs text-green-400">
                          You save {money(savings * item.quantity)}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-luxury-muted">Original price</span>
                <span>{money(originalSubtotal)}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-luxury-muted">Subtotal</span>
                <span>{money(subtotal)}</span>
              </div>

              {totalSavings > 0 && (
                <div className="flex justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-green-400">
                    <Tag size={15} />
                    You saved
                  </span>

                  <span className="font-semibold text-green-400">
                    -{money(totalSavings)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-sm">
                <span className="text-luxury-muted">Delivery</span>
                <span className="text-xs text-luxury-muted">
                  To be agreed
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-between border-t border-luxury-border pt-6">
              <span className="text-xs uppercase tracking-widest">
                Total before delivery
              </span>

              <span className="font-display text-xl text-luxury-gold">
                {money(subtotal)}
              </span>
            </div>

            {totalSavings > 0 && (
              <p className="mt-4 border border-green-400/30 bg-green-400/5 p-3 text-center text-xs text-green-400">
                You're saving {money(totalSavings)} on this order!
              </p>
            )}

            <div className="mt-7 flex gap-3 border-t border-luxury-border pt-6">
              <ShieldCheck className="shrink-0 text-luxury-gold" size={21} />

              <p className="text-xs leading-6 text-luxury-muted">
                Payment arrangements are made directly with Anjola's Jewelry.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}