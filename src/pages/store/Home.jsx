
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight, ArrowUpRight, Instagram, Music2, CalendarDays,
  Gem, Truck, ShieldCheck, Heart, Sparkles
} from "lucide-react";
import { Link } from "react-router-dom";
import { useProducts } from "../../context/ProductContext";
import ProductCard from "../../components/products/ProductCard";
import { getEvents } from "../../services/productService";

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 }
};

const formatDate = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
};

export default function Home() {
  const { products = [] } = useProducts();
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  useEffect(() => {
    let active = true;

    const loadEvents = async () => {
      try {
        const data = await getEvents();
        if (active) setEvents(data || []);
      } catch (error) {
        console.error("Could not load events:", error);
        if (active) setEvents([]);
      } finally {
        if (active) setLoadingEvents(false);
      }
    };

    loadEvents();
    return () => { active = false; };
  }, []);

  const latestProducts = products
    .filter((product) => product.isNewArrival)
    .slice(0, 4);

  const displayedProducts = latestProducts.length
    ? latestProducts
    : products.slice(0, 4);

  const categories = [...new Set(
    products.map((product) => product.category).filter(Boolean)
  )].slice(0, 4);

  const totalProducts = products.length;

  return (
    <main className="overflow-hidden bg-luxury-bg text-luxury-cream">

      {/* SOCIAL ANNOUNCEMENT */}
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-b border-luxury-border bg-luxury-surface px-4 py-3 text-[10px] tracking-wider">
        <a
          href="https://www.instagram.com/anjolas_jewelry/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-luxury-cream transition hover:text-luxury-gold"
        >
          <Instagram size={15} className="text-luxury-gold" />
          Discover us on Instagram
          <ArrowUpRight size={13} className="text-luxury-gold" />
        </a>

        <span className="text-luxury-muted">|</span>

        <a
          href="https://www.tiktok.com/@anjolas.jewelry?_r=1&_t=ZS-9CZkRr9orju"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-luxury-cream transition hover:text-luxury-gold"
        >
          <Music2 size={15} className="text-luxury-gold" />
          Follow us on TikTok
          <ArrowUpRight size={13} className="text-luxury-gold" />
        </a>
      </div>

      {/* HERO */}
      <section className="relative flex min-h-[480px] items-center px-5 py-20 sm:min-h-[560px] sm:px-10 lg:px-16">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(10,10,9,.94), rgba(10,10,9,.55)), url('https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=1800')"
          }}
        />

        <div className="relative z-10 max-w-xl">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            transition={{ duration: 0.6 }}
          >
            <p className="text-[10px] font-semibold tracking-[3px] text-luxury-gold">
              ANJOLA'S JEWELRY
            </p>

            <h1 className="mt-5 font-display text-5xl leading-tight sm:text-7xl">
              Elegance in
              <br />
              every <em className="text-luxury-gold">detail.</em>
            </h1>

            <p className="mt-5 max-w-md text-sm leading-7 text-luxury-cream/70">
              Discover beautiful jewellery pieces selected to complement
              your style and make every moment special.
            </p>

            <Link
              to="/shop"
              className="mt-8 inline-flex items-center gap-4 bg-luxury-gold px-6 py-4 text-[10px] font-bold tracking-widest text-luxury-bg transition hover:bg-luxury-goldLight"
            >
              SHOP NOW <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* EVENTS */}
      <section className="px-5 py-14 sm:px-10 lg:px-16">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-[10px] tracking-[3px] text-luxury-gold">
              WHAT'S HAPPENING
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl">
              Our Events
            </h2>
          </div>

          <Link
            to="/events"
            className="flex items-center gap-2 text-[10px] tracking-wider text-luxury-gold hover:text-luxury-goldLight"
          >
            VIEW ALL <ArrowUpRight size={15} />
          </Link>
        </div>

        {loadingEvents ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-44 animate-pulse bg-luxury-surface"
              />
            ))}
          </div>
        ) : events.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.slice(0, 3).map((event) => (
              <Link
                key={event.id}
                to="/events"
                className="group relative h-52 overflow-hidden border border-luxury-border bg-luxury-surface"
              >
                {event.imageUrl ? (
                  <img
                    src={event.imageUrl}
                    alt={event.name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 bg-luxury-card" />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent" />

                <div className="absolute bottom-0 left-0 p-5">
                  <p className="flex items-center gap-2 text-[9px] tracking-widest text-luxury-gold">
                    <Sparkles size={13} /> ANJOLA'S EVENT
                  </p>

                  <h3 className="mt-2 font-display text-2xl text-white">
                    {event.name}
                  </h3>

                  {event.startsAt && (
                    <p className="mt-2 flex items-center gap-2 text-[10px] text-white/70">
                      <CalendarDays size={13} />
                      {formatDate(event.startsAt)}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="border border-luxury-border bg-luxury-surface px-5 py-10 text-center">
            <CalendarDays className="mx-auto text-luxury-gold" size={25} />
            <p className="mt-3 font-display text-xl">
              No active events at the moment.
            </p>
            <p className="mt-2 text-xs text-luxury-muted">
              Check back soon for our latest announcements.
            </p>
          </div>
        )}
      </section>

      {/* LATEST PRODUCTS */}
      <section className="border-y border-luxury-border bg-luxury-surface px-5 py-14 sm:px-10 lg:px-16">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-[10px] tracking-[3px] text-luxury-gold">
              JUST ARRIVED
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl">
              Latest Pieces
            </h2>
          </div>

          <Link
            to="/shop"
            className="flex items-center gap-2 text-[10px] tracking-wider text-luxury-gold hover:text-luxury-goldLight"
          >
            VIEW SHOP <ArrowUpRight size={15} />
          </Link>
        </div>

        {displayedProducts.length ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-luxury-muted">
            New products will appear here soon.
          </p>
        )}
      </section>

      {/* SHOP BY CATEGORY */}
      <section className="px-5 py-14 sm:px-10 lg:px-16">
        <div className="mb-7">
          <p className="text-[10px] tracking-[3px] text-luxury-gold">
            FIND YOUR STYLE
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl">
            Shop by Category
          </h2>
        </div>

        {categories.length ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {categories.map((category) => {
              const product = products.find(
                (item) => item.category === category && item.image
              );

              return (
                <Link
                  key={category}
                  to="/shop"
                  className="group relative aspect-[4/5] overflow-hidden bg-luxury-surface"
                >
                  {product?.image ? (
                    <img
                      src={product.image}
                      alt={category}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Gem size={35} className="text-luxury-gold" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />

                  <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between p-3 sm:p-5">
                    <h3 className="font-display text-lg sm:text-2xl">
                      {category}
                    </h3>
                    <ArrowUpRight
                      size={17}
                      className="text-luxury-gold"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="py-8 text-sm text-luxury-muted">
            Categories will appear as products are added.
          </p>
        )}
      </section>

      {/* BRAND PROMISE */}
      <section className="grid grid-cols-2 border-y border-luxury-border bg-luxury-surface sm:grid-cols-4">
        {[
          { icon: Gem, title: "Curated Pieces", text: "Selected with care" },
          { icon: Sparkles, title: "Timeless Style", text: "Beauty that lasts" },
          { icon: ShieldCheck, title: "Personal Service", text: "Here to help" },
          { icon: Truck, title: "Delivery", text: "Arranged with you" }
        ].map(({ icon: Icon, title, text }) => (
          <div
            key={title}
            className="border-b border-luxury-border px-3 py-7 text-center last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0"
          >
            <Icon size={21} className="mx-auto text-luxury-gold" />
            <h3 className="mt-3 text-sm font-medium">{title}</h3>
            <p className="mt-1 text-[10px] text-luxury-muted">{text}</p>
          </div>
        ))}
      </section>

      {/* BRAND MESSAGE */}
      <section className="px-5 py-16 text-center sm:px-10">
        <Heart size={25} className="mx-auto text-luxury-gold" />

        <h2 className="mt-5 font-display text-3xl sm:text-5xl">
          Your style. Your story.
        </h2>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-luxury-muted">
          Find jewellery that expresses your personality and adds
          something special to every moment.
        </p>

        <Link
          to="/shop"
          className="mt-7 inline-flex items-center gap-3 border border-luxury-gold px-6 py-4 text-[10px] font-bold tracking-widest text-luxury-gold transition hover:bg-luxury-gold hover:text-luxury-bg"
        >
          EXPLORE THE COLLECTION <ArrowRight size={15} />
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-luxury-border bg-luxury-surface px-5 py-9 sm:px-10 lg:px-16">
        <div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl tracking-widest text-luxury-gold">
              ANJOLA'S
            </h2>
            <p className="mt-1 text-[9px] tracking-[5px]">
              J E W E L R Y
            </p>
            <p className="mt-3 text-xs text-luxury-muted">
              Elegance in every detail.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-3 text-xs text-luxury-muted">
            <Link to="/shop" className="hover:text-luxury-gold">Shop</Link>
            <Link to="/collections" className="hover:text-luxury-gold">Collections</Link>
            <Link to="/events" className="hover:text-luxury-gold">Events</Link>
            <Link to="/wishlist" className="hover:text-luxury-gold">Wishlist</Link>
            <Link to="/account" className="hover:text-luxury-gold">My Account</Link>

            <a
              href="https://www.instagram.com/anjolas_jewelry/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-luxury-gold"
            >
              Instagram
            </a>

            <a
              href="https://www.tiktok.com/@anjolas.jewelry?_r=1&_t=ZS-9CZkRr9orju"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-luxury-gold"
            >
              TikTok
            </a>
          </div>
        </div>

        <div className="mt-7 flex flex-col justify-between gap-2 border-t border-luxury-border pt-5 text-[10px] text-luxury-muted sm:flex-row">
          <p>© {new Date().getFullYear()} Anjola's Jewelry. All rights reserved.</p>
          <p>{totalProducts} products available</p>
        </div>
      </footer>
    </main>
  );
}
