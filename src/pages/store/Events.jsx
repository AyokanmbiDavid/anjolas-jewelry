
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarDays, Sparkles, ArrowDown, Clock, AlertCircle } from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import { getEvents } from "../../services/productService";
import ProductCard from "../../components/products/ProductCard";

const formatDate = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const getEventDate = (event) => {
  const start = formatDate(event.starts_at);
  const end = formatDate(event.ends_at);
  if (start && end) return `${start} — ${end}`;
  return start || end || "Special event";
};

export default function Events() {
  const { products, loadingProducts } = useProducts();
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadEvents = async () => {
      try {
        setLoadingEvents(true);
        setError("");
        const data = await getEvents();
        if (mounted) setEvents(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Could not load events:", err);
        if (mounted) {
          setError(err.message || "We couldn't load events. Please try again.");
          setToast("Unable to load events.");
        }
      } finally {
        if (mounted) setLoadingEvents(false);
      }
    };

    loadEvents();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const activeEvents = events.filter((event) => {
    if (event.status && event.status !== "active") return false;
    if (event.ends_at && new Date(event.ends_at) < new Date()) return false;
    return true;
  });

  const getEventProducts = (event) =>
    products.filter((product) => String(product.eventId) === String(event.id));

  const isLoading = loadingEvents || loadingProducts;

  return (
    <main className="min-h-screen bg-luxury-bg pb-24">
      <section className="relative overflow-hidden border-b border-luxury-border">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(197,164,109,0.13),transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl px-5 py-20 text-center sm:px-8 sm:py-28">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[3px] text-luxury-gold">
              <Sparkles size={14} /> Anjola's Jewelry
            </span>
            <h1 className="mt-6 font-display text-4xl leading-tight text-luxury-cream sm:text-6xl">
              Exclusive <span className="italic text-luxury-gold">Events</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-luxury-muted sm:text-base">
              Discover special occasions, limited-time collections and exclusive
              offers curated to make every moment unforgettable.
            </p>
            <a
              href="#event-list"
              className="mt-9 inline-flex items-center gap-3 border border-luxury-gold px-7 py-4 text-[10px] font-semibold uppercase tracking-[2px] text-luxury-gold transition hover:bg-luxury-gold hover:text-luxury-bg"
            >
              Explore Events <ArrowDown size={15} />
            </a>
          </motion.div>
        </div>
      </section>

      <section id="event-list" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[3px] text-luxury-gold">
              What's happening
            </p>
            <h2 className="mt-3 font-display text-3xl text-luxury-cream sm:text-4xl">
              Current Events
            </h2>
          </div>
          {!isLoading && (
            <p className="text-xs text-luxury-muted">
              {activeEvents.length} {activeEvents.length === 1 ? "event" : "events"} available
            </p>
          )}
        </div>

        {isLoading ? (
          <div className="grid gap-8">
            {[1, 2].map((item) => (
              <div key={item} className="animate-pulse border border-luxury-border">
                <div className="aspect-[16/7] bg-luxury-card" />
                <div className="space-y-3 p-6">
                  <div className="h-3 w-1/3 bg-luxury-card" />
                  <div className="h-6 w-1/2 bg-luxury-card" />
                  <div className="h-3 w-2/3 bg-luxury-card" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="border border-red-900/50 bg-luxury-card px-6 py-12 text-center">
            <AlertCircle className="mx-auto text-red-400" size={30} />
            <p className="mt-4 text-sm text-luxury-cream">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-5 border border-luxury-gold px-6 py-3 text-xs uppercase tracking-widest text-luxury-gold hover:bg-luxury-gold hover:text-luxury-bg"
            >
              Try Again
            </button>
          </div>
        ) : activeEvents.length === 0 ? (
          <div className="border border-luxury-border bg-luxury-card px-6 py-20 text-center">
            <CalendarDays className="mx-auto text-luxury-gold" size={38} strokeWidth={1.2} />
            <h3 className="mt-6 font-display text-2xl text-luxury-cream">
              No Current Events
            </h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-luxury-muted">
              There are no active events at the moment. Check back soon for
              exclusive offers and special collections.
            </p>
          </div>
        ) : (
          <div className="space-y-16">
            {activeEvents.map((event, index) => {
              const eventProducts = getEventProducts(event);

              return (
                <motion.article
                  key={event.id}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.6, delay: index * 0.08 }}
                  className="min-w-0"
                >
                  <div className="relative overflow-hidden border border-luxury-border bg-luxury-card">
                    {event.image_url ? (
                      <img
                        src={event.image_url}
                        alt={event.name}
                        loading="lazy"
                        className="aspect-[16/8] w-full object-cover sm:aspect-[16/6]"
                      />
                    ) : (
                      <div className="flex aspect-[16/8] items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(197,164,109,0.18),transparent_65%)] sm:aspect-[16/6]">
                        <Sparkles size={50} className="text-luxury-gold" strokeWidth={1} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-10">
                      <span className="inline-flex items-center gap-2 border border-luxury-gold bg-black/50 px-3 py-2 text-[9px] font-semibold uppercase tracking-[2px] text-luxury-gold">
                        <Sparkles size={12} /> Featured Event
                      </span>
                      <h3 className="mt-4 font-display text-3xl text-white sm:text-5xl">
                        {event.name}
                      </h3>
                    </div>
                  </div>

                  <div className="grid gap-6 border-x border-b border-luxury-border bg-luxury-card p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
                    <div>
                      <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[1.5px] text-luxury-gold">
                        <Clock size={14} /> {getEventDate(event)}
                      </div>
                      <p className="mt-4 max-w-3xl text-sm leading-7 text-luxury-muted">
                        {event.description || "Explore this exclusive event and discover selected pieces from Anjola's Jewelry."}
                      </p>
                    </div>
                    <div className="border-t border-luxury-border pt-4 text-center sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
                      <p className="font-display text-3xl text-luxury-gold">
                        {eventProducts.length}
                      </p>
                      <p className="mt-1 text-[9px] uppercase tracking-[2px] text-luxury-muted">
                        Featured Pieces
                      </p>
                    </div>
                  </div>

                  {eventProducts.length > 0 ? (
                    <div className="mt-8">
                      <div className="mb-6 flex items-center justify-between">
                        <h4 className="font-display text-xl text-luxury-cream sm:text-2xl">
                          Shop This Event
                        </h4>
                        <span className="text-[9px] uppercase tracking-[1.5px] text-luxury-muted">
                          {eventProducts.length} pieces
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
                        {eventProducts.map((product) => (
                          <ProductCard key={product.id} product={product} event={event} />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 border border-luxury-border px-5 py-8 text-center">
                      <p className="text-sm text-luxury-muted">
                        Products for this event will be announced soon.
                      </p>
                    </div>
                  )}
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-5 z-[100] flex items-center gap-3 border border-luxury-gold bg-luxury-card px-5 py-4 text-sm text-luxury-cream shadow-2xl"
          >
            <AlertCircle size={17} className="text-luxury-gold" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
