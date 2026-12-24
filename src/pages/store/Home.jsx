
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight, ArrowUpRight, Instagram, Sparkles, Gem,
  Truck, ShieldCheck, Heart, CalendarDays, Clock
} from "lucide-react";
import { Link } from "react-router-dom";
import { useProducts } from "../../context/ProductContext";
import ProductCard from "../../components/products/ProductCard";
import { getEvents } from "../../services/productService";

const reveal = {
  hidden: { opacity: 0, y: 25 },
  visible: { opacity: 1, y: 0 },
};

const formatDate = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric", month: "long", year: "numeric"
  });
};

const money = (price) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency", currency: "NGN", maximumFractionDigits: 0
  }).format(price || 0);

export default function Home() {
  const { products = [] } = useProducts();
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  useEffect(() => {
    let mounted = true;
    const loadEvents = async () => {
      try {
        const data = await getEvents();
        if (mounted) setEvents(data || []);
      } catch (error) {
        console.error("Could not load homepage events:", error);
        if (mounted) setEvents([]);
      } finally {
        if (mounted) setLoadingEvents(false);
      }
    };
    loadEvents();
    return () => { mounted = false; };
  }, []);

  const latestProducts = products
    .filter((product) => product.isNewArrival)
    .slice(0, 4);

  const displayedProducts = latestProducts.length
    ? latestProducts
    : products.slice(0, 4);

  const categories = [...new Set(
    products.map((product) => product.category).filter(Boolean)
  )].slice(0, 4).map((name) => ({
    name,
    product: products.find((product) => product.category === name)
  }));

  const totalProducts = products.length;
  const hasEvents = events.length > 0;

  return (
    <main className="overflow-hidden bg-luxury-bg text-luxury-cream">
      {/* INSTAGRAM ANNOUNCEMENT */}
      <a
        href="https://www.instagram.com/anjolas_jewelry/"
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center justify-center gap-3 border-b border-luxury-gold/30 bg-luxury-surface px-4 py-3 text-center text-[9px] font-semibold uppercase tracking-[2px] transition hover:bg-luxury-card sm:text-[10px]"
      >
        <Instagram size={15} className="text-luxury-gold" />
        <span>Discover more of our world on Instagram</span>
        <ArrowUpRight size={14} className="text-luxury-gold transition group-hover:-translate-y-1 group-hover:translate-x-1" />
      </a>

      {/* HERO */}
      <section className="relative flex min-h-[650px] h-[85vh] max-h-[900px] items-center overflow-hidden px-6 py-20 sm:px-12 lg:px-20">
        <div
          className="absolute inset-0 scale-105 bg-cover bg-center"
          style={{
            backgroundImage: "linear-gradient(90deg, rgba(10,10,9,.97) 0%, rgba(10,10,9,.78) 45%, rgba(10,10,9,.15) 100%), url('https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=1800)"
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-luxury-bg/70 via-transparent to-transparent" />

        <div className="relative z-10 max-w-3xl">
          <motion.div initial="hidden" animate="visible" variants={reveal} transition={{ duration: 0.7 }} className="flex items-center gap-3 text-[10px] font-semibold tracking-[4px] text-luxury-gold">
            <span className="h-px w-8 bg-luxury-gold" />
            THE ART OF ELEGANCE
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 35 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.15 }} className="mt-8 font-display text-6xl font-normal leading-[1.08] tracking-tight sm:text-7xl lg:text-[100px]">
            Elegance<br />in every<br /><em className="text-luxury-gold">detail.</em>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.35 }} className="mt-7 max-w-md text-sm leading-8 text-luxury-cream/70 sm:text-base">
            Discover jewellery that speaks without words. Beautifully selected pieces to celebrate your individuality and make every moment shine.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5 }} className="mt-9 flex flex-wrap items-center gap-4">
            <Link to="/shop" className="group inline-flex items-center gap-5 border border-luxury-gold bg-luxury-gold px-7 py-5 text-[10px] font-bold tracking-[2px] text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold">
              SHOP THE COLLECTION
              <ArrowUpRight size={17} className="transition group-hover:translate-x-1 group-hover:-translate-y-1" />
            </Link>
            <a href="#categories" className="inline-flex items-center gap-3 border border-white/30 px-7 py-5 text-[10px] font-semibold tracking-[2px] text-white transition hover:border-luxury-gold hover:text-luxury-gold">
              DISCOVER MORE
            </a>
          </motion.div>
        </div>

        <div className="absolute bottom-9 left-6 right-6 z-10 flex items-center justify-between border-t border-white/20 pt-5 text-[9px] tracking-[2px] text-white/60 sm:left-12 sm:right-12 lg:left-20 lg:right-20">
          <span>TIMELESS BEAUTY. EVERYDAY LUXURY.</span>
          <span>ANJOLA'S JEWELRY</span>
        </div>
      </section>

      {/* LIVE EVENT MARQUEE */}
      {hasEvents && (
        <div className="overflow-hidden border-y border-luxury-gold/30 bg-luxury-gold py-3 text-luxury-bg">
          <motion.div
            className="flex w-max items-center gap-10 whitespace-nowrap"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          >
            {[...events, ...events, ...events, ...events].map((event, index) => (
              <span key={`${event.id}-${index}`} className="flex items-center gap-5 text-[10px] font-bold tracking-[3px]">
                <Sparkles size={14} />
                {event.name?.toUpperCase()} — DISCOVER WHAT'S HAPPENING AT ANJOLA'S
                <span className="text-lg">✦</span>
              </span>
            ))}
          </motion.div>
        </div>
      )}

      {/* EVENTS SECTION */}
      <section className="px-5 py-20 sm:px-10 lg:px-16 lg:py-24">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={reveal} transition={{ duration: 0.7 }} className="mb-12 flex flex-wrap items-end justify-between gap-5">
          <div>
            <span className="flex items-center gap-3 text-[10px] font-semibold tracking-[3px] text-luxury-gold">
              <span className="h-px w-7 bg-luxury-gold" />
              WHAT'S HAPPENING
            </span>
            <h2 className="mt-4 font-display text-4xl sm:text-6xl">
              Special <em className="text-luxury-gold">moments.</em>
            </h2>
            <p className="mt-4 text-sm text-luxury-muted">
              Discover our latest events, experiences and special announcements.
            </p>
          </div>
          <Link to="/events" className="group flex items-center gap-3 border-b border-luxury-gold pb-2 text-[10px] font-semibold tracking-[2px] text-luxury-gold transition hover:text-luxury-goldLight">
            GO TO EVENTS PAGE
            <ArrowUpRight size={16} className="transition group-hover:translate-x-1 group-hover:-translate-y-1" />
          </Link>
        </motion.div>

        {loadingEvents ? (
          <div className="grid gap-5 md:grid-cols-2">
            {[1, 2].map((item) => <div key={item} className="h-64 animate-pulse border border-luxury-border bg-luxury-surface" />)}
          </div>
        ) : hasEvents ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {events.slice(0, 3).map((event, index) => (
              <motion.div key={event.id} initial={{ opacity: 0, y: 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: index * 0.1 }} className="group relative min-h-[340px] overflow-hidden border border-luxury-border bg-luxury-surface">
                {event.image_url ? (
                  <img src={event.image_url} alt={event.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-luxury-card to-luxury-bg" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/65 to-black/10" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <span className="inline-flex items-center gap-2 border border-luxury-gold/60 bg-black/30 px-3 py-2 text-[9px] font-semibold tracking-[2px] text-luxury-gold">
                    <Sparkles size={13} /> ANJOLA'S EVENT
                  </span>
                  <h3 className="mt-5 font-display text-3xl text-white">{event.name}</h3>
                  {event.description && <p className="mt-3 line-clamp-2 text-xs leading-6 text-white/70">{event.description}</p>}
                  {event.starts_at && (
                    <p className="mt-4 flex items-center gap-2 text-[10px] tracking-wide text-white/80">
                      <CalendarDays size={14} className="text-luxury-gold" />
                      {formatDate(event.starts_at)}
                    </p>
                  )}
                  <Link to="/events" className="mt-5 inline-flex items-center gap-3 text-[10px] font-bold tracking-[2px] text-luxury-gold transition hover:text-white">
                    EXPLORE EVENT <ArrowUpRight size={15} />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="border border-luxury-border bg-luxury-surface px-6 py-12 text-center">
            <CalendarDays size={30} className="mx-auto text-luxury-gold" strokeWidth={1.3} />
            <h3 className="mt-5 font-display text-2xl">Something beautiful is coming.</h3>
            <p className="mt-2 text-sm text-luxury-muted">There are no active events at the moment. Check back soon.</p>
            <Link to="/events" className="mt-6 inline-flex items-center gap-3 border border-luxury-gold px-6 py-4 text-[10px] font-bold tracking-[2px] text-luxury-gold transition hover:bg-luxury-gold hover:text-luxury-bg">
              GO TO EVENTS PAGE <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </section>

      {/* LATEST ARRIVALS */}
      <section id="latest" className="px-5 py-20 sm:px-10 lg:px-16 lg:py-28">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={reveal} transition={{ duration: 0.7 }} className="mb-12 flex flex-wrap items-end justify-between gap-5">
          <div>
            <span className="flex items-center gap-3 text-[10px] font-semibold tracking-[3px] text-luxury-gold">
              <span className="h-px w-7 bg-luxury-gold" />
              JUST ARRIVED
            </span>
            <h2 className="mt-4 font-display text-4xl sm:text-6xl">
              The latest <em className="text-luxury-gold">pieces.</em>
            </h2>
            <p className="mt-4 text-sm text-luxury-muted">Fresh additions to make your everyday moments shine.</p>
          </div>
          <Link to="/shop" className="group flex items-center gap-3 border-b border-luxury-gold pb-2 text-[10px] font-semibold tracking-[2px] text-luxury-gold transition hover:text-luxury-goldLight">
            VIEW ALL PIECES <ArrowUpRight size={16} className="transition group-hover:translate-x-1 group-hover:-translate-y-1" />
          </Link>
        </motion.div>

        {displayedProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {displayedProducts.map((product, index) => (
              <motion.div key={product.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: index * 0.1 }}>
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="border border-luxury-border px-6 py-16 text-center">
            <Gem size={30} className="mx-auto text-luxury-gold" />
            <p className="mt-5 font-display text-2xl">New pieces are coming soon.</p>
            <p className="mt-2 text-sm text-luxury-muted">Please check back for our latest collection.</p>
          </div>
        )}
      </section>

      {/* BRAND PROMISE */}
      <section className="grid grid-cols-2 border-y border-luxury-border bg-luxury-surface sm:grid-cols-4">
        {[
          { icon: Gem, title: "Curated Pieces", text: "Selected with care" },
          { icon: Sparkles, title: "Timeless Style", text: "Beauty that lasts" },
          { icon: ShieldCheck, title: "Personal Service", text: "We're here to help" },
          { icon: Truck, title: "Delivery", text: "Arranged with you" },
        ].map((item, index) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className={`flex flex-col items-center justify-center border-luxury-border px-4 py-8 text-center ${index < 2 ? "border-b sm:border-b-0" : ""} ${index % 2 === 0 ? "sm:border-l-0" : "sm:border-l"}`}>
              <Icon size={22} className="text-luxury-gold" strokeWidth={1.4} />
              <h3 className="mt-4 font-display text-base sm:text-lg">{item.title}</h3>
              <p className="mt-1 text-[10px] text-luxury-muted">{item.text}</p>
            </div>
          );
        })}
      </section>

      {/* EDITORIAL PROMO */}
      <section className="relative mx-5 my-20 overflow-hidden border border-luxury-border sm:mx-10 lg:mx-16">
        <div className="grid min-h-[430px] md:grid-cols-2">
          <div className="relative min-h-[300px] overflow-hidden">
            <img src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=1000" alt="Elegant jewellery detail" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-1000 hover:scale-105" />
          </div>
          <div className="flex flex-col justify-center bg-luxury-surface px-7 py-14 sm:px-12 lg:px-16">
            <span className="text-[10px] font-semibold tracking-[3px] text-luxury-gold">A TOUCH OF LUXURY</span>
            <h2 className="mt-5 font-display text-4xl leading-tight sm:text-5xl">Your style.<br />Your story.<br /><em className="text-luxury-gold">Your shine.</em></h2>
            <p className="mt-6 max-w-sm text-sm leading-8 text-luxury-muted">The right accessory has a way of making you feel extraordinary. Find the pieces that feel like you.</p>
            <Link to="/shop" className="group mt-8 inline-flex w-fit items-center gap-5 border border-luxury-gold px-7 py-4 text-[10px] font-semibold tracking-[2px] text-luxury-gold transition hover:bg-luxury-gold hover:text-luxury-bg">
              FIND YOUR STYLE <ArrowRight size={17} className="transition group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* SHOP BY CATEGORY */}
      <section id="categories" className="bg-luxury-surface px-5 py-20 sm:px-10 lg:px-16 lg:py-28">
        <div className="mb-12 text-center">
          <span className="text-[10px] font-semibold tracking-[3px] text-luxury-gold">FIND YOUR SIGNATURE</span>
          <h2 className="mt-4 font-display text-4xl sm:text-6xl">Explore by <em className="text-luxury-gold">category.</em></h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-luxury-muted">From delicate details to statement pieces, discover something that feels uniquely yours.</p>
        </div>

        {categories.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
            {categories.map((category, index) => (
              <motion.div key={category.name} initial={{ opacity: 0, y: 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: index * 0.1 }}>
                <Link to="/shop" className="group relative block aspect-[3/4] overflow-hidden bg-luxury-card">
                  <img src={category.product.image} alt={category.name} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent transition group-hover:from-black/70" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
                    <p className="text-[9px] tracking-[2px] text-luxury-gold">EXPLORE COLLECTION</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <h3 className="font-display text-xl sm:text-2xl">{category.name}</h3>
                      <span className="grid h-9 w-9 shrink-0 place-items-center border border-luxury-gold text-luxury-gold transition group-hover:bg-luxury-gold group-hover:text-luxury-bg"><ArrowUpRight size={17} /></span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="py-12 text-center text-sm text-luxury-muted">Our categories will appear here as products are added.</p>
        )}
      </section>

      {/* BRAND STORY */}
      <section className="grid md:grid-cols-2">
        <div className="relative min-h-[350px] overflow-hidden md:min-h-[600px]">
          <img src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=1100" alt="An elegant jewellery collection" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-black/10" />
          <div className="absolute bottom-7 left-7 border-l border-luxury-gold pl-4">
            <p className="text-[9px] tracking-[3px] text-white">ANJOLA'S JEWELRY</p>
            <p className="mt-1 font-display text-xl italic text-white">Elegance in every detail.</p>
          </div>
        </div>
        <div className="flex flex-col items-start justify-center bg-luxury-bg px-7 py-20 sm:px-12 lg:px-20">
          <span className="flex items-center gap-3 text-[10px] font-semibold tracking-[3px] text-luxury-gold"><span className="h-px w-7 bg-luxury-gold" />THE ANJOLA'S EXPERIENCE</span>
          <h2 className="mt-6 font-display text-4xl leading-tight sm:text-6xl">More than<br />jewellery.<br /><em className="text-luxury-gold">A feeling.</em></h2>
          <p className="mt-7 max-w-md text-sm leading-8 text-luxury-muted">We believe the right piece does more than complete an outfit. It expresses your personality, celebrates your individuality and makes ordinary moments feel extraordinary.</p>
          <div className="mt-8 flex items-center gap-4 border-t border-luxury-border pt-6">
            <Heart size={22} className="text-luxury-gold" strokeWidth={1.3} />
            <p className="text-xs leading-6 text-luxury-muted">Chosen with care. Worn with confidence.</p>
          </div>
          <Link to="/shop" className="group mt-9 inline-flex items-center gap-5 bg-luxury-gold px-7 py-5 text-[10px] font-bold tracking-[2px] text-luxury-bg transition hover:bg-luxury-goldLight">
            EXPLORE ANJOLA'S <ArrowRight size={17} className="transition group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="relative overflow-hidden border-y border-luxury-border px-6 py-24 text-center sm:py-32">
        <div className="absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=1400')" }} />
        <div className="absolute inset-0 bg-luxury-bg/80" />
        <div className="relative z-10 mx-auto max-w-2xl">
          <Sparkles size={25} className="mx-auto text-luxury-gold" strokeWidth={1.3} />
          <p className="mt-6 text-[10px] font-semibold tracking-[4px] text-luxury-gold">YOUR NEXT FAVOURITE PIECE AWAITS</p>
          <h2 className="mt-5 font-display text-4xl leading-tight sm:text-6xl">A little shine<br />goes a <em className="text-luxury-gold">long way.</em></h2>
          <p className="mt-5 text-sm leading-7 text-luxury-muted">Explore {totalProducts} beautiful {totalProducts === 1 ? "piece" : "pieces"} in our collection and find something made for your moments.</p>
          <Link to="/shop" className="group mt-9 inline-flex items-center gap-5 border border-luxury-gold bg-luxury-gold px-8 py-5 text-[10px] font-bold tracking-[2px] text-luxury-bg transition hover:bg-transparent hover:text-luxury-gold">
            SHOP NOW <ArrowUpRight size={18} className="transition group-hover:translate-x-1 group-hover:-translate-y-1" />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-luxury-bg px-6 py-12 sm:px-12 lg:px-16">
        <div className="flex flex-col justify-between gap-10 border-b border-luxury-border pb-10 sm:flex-row sm:items-center">
          <div>
            <Link to="/" className="inline-block">
              <h2 className="font-display text-3xl tracking-[3px] text-luxury-gold">ANJOLA'S</h2>
              <span className="mt-1 block text-[9px] tracking-[6px] text-luxury-cream">J E W E L R Y</span>
            </Link>
            <p className="mt-4 text-xs text-luxury-muted">Elegance in every detail.</p>
          </div>
          <div className="flex flex-wrap gap-x-7 gap-y-4 text-xs text-luxury-muted">
            <Link to="/shop" className="transition hover:text-luxury-gold">Shop</Link>
            <Link to="/collections" className="transition hover:text-luxury-gold">Collections</Link>
            <Link to="/events" className="transition hover:text-luxury-gold">Events</Link>
            <Link to="/wishlist" className="transition hover:text-luxury-gold">Wishlist</Link>
            <Link to="/account" className="transition hover:text-luxury-gold">My Account</Link>
            <a href="https://www.instagram.com/anjolas_jewelry/" target="_blank" rel="noopener noreferrer" className="transition hover:text-luxury-gold">Instagram</a>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-3 pt-7 text-[10px] text-luxury-muted sm:flex-row">
          <p>© {new Date().getFullYear()} Anjola's Jewelry. All rights reserved.</p>
          <p>Made with elegance.</p>
        </div>
      </footer>
    </main>
  );
}
