import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Instagram,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import products from "../../data/products";

const categories = [
  {
    name: "Necklaces",
    image: products[0].image,
  },
  {
    name: "Rings",
    image: products[1].image,
  },
  {
    name: "Bracelets",
    image: products[2].image,
  },
  {
    name: "Earrings",
    image: products[3].image,
  },
];

const money = (price) =>
  price.toLocaleString("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  });

export default function Home() {
  return (
    <main className="overflow-hidden bg-luxury-bg text-luxury-cream">
      {/* HERO */}
      <section className="relative flex min-h-[620px] h-[85vh] max-h-[850px] items-center overflow-hidden px-7 py-16 sm:px-12 lg:px-20">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `
              linear-gradient(90deg, rgba(10,10,9,.96), rgba(10,10,9,.72), rgba(10,10,9,.12)),
              url('https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=1800')
            `,
          }}
        />

        <div className="relative z-10 max-w-2xl">
          <motion.span
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-[10px] font-semibold tracking-[3px] text-luxury-gold"
          >
            <Sparkles size={15} />
            THE ART OF ELEGANCE
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mt-7 font-display text-6xl font-normal leading-[1.1] tracking-tight sm:text-7xl lg:text-8xl"
          >
            Beauty in
            <br />
            every <em className="text-luxury-gold">detail.</em>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-7 max-w-md text-sm leading-8 text-luxury-cream/70"
          >
            Discover timeless pieces that make every moment
            unforgettable. Elegance, made for you.
          </motion.p>

          <motion.a
            href="#featured"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="mt-9 inline-flex items-center gap-5 bg-luxury-gold px-6 py-4 text-xs font-semibold text-luxury-bg transition hover:-translate-y-1 hover:bg-luxury-goldLight"
          >
            Explore collection <ArrowUpRight size={17} />
          </motion.a>
        </div>

        <div className="absolute bottom-8 left-7 right-7 z-10 flex justify-between text-[9px] tracking-[2px] text-luxury-cream/70 sm:left-12 sm:right-12 lg:left-20 lg:right-20">
          <span>TIMELESS BEAUTY</span>
          <span>01 / 04</span>
        </div>
      </section>

      {/* BRAND STRIP */}
      <section className="flex flex-wrap items-center justify-around gap-4 border-y border-luxury-border px-5 py-6 text-center text-[9px] tracking-[2px] text-luxury-cream/70">
        <span>TIMELESS DESIGN</span>
        <span className="text-luxury-gold">✦</span>
        <span>MADE TO BE REMEMBERED</span>
        <span className="text-luxury-gold">✦</span>
        <span>YOUR EVERYDAY LUXURY</span>
      </section>

      {/* FEATURED PRODUCTS */}
      <section id="featured" className="px-6 py-20 sm:px-10 lg:px-16 lg:py-28">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <span className="text-[10px] font-semibold tracking-[3px] text-luxury-gold">
              CURATED FOR YOU
            </span>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl">
              Featured <em className="text-luxury-gold">pieces</em>
            </h2>
            <p className="mt-3 text-sm text-luxury-muted">
              Little details. Lasting impressions.
            </p>
          </div>

          <a
            href="/shop"
            className="flex items-center gap-2 pb-2 text-xs text-luxury-gold transition hover:text-luxury-goldLight"
          >
            Explore all <ArrowUpRight size={16} />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-6">
          {products.slice(0, 3).map((product, index) => (
            <motion.article
              key={product.id}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.12 }}
              className="group min-w-0"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-luxury-card">
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />

                <button
                  type="button"
                  aria-label={`Wishlist ${product.name}`}
                  title="Wishlist coming soon"
                  className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-luxury-cream text-luxury-bg transition hover:bg-luxury-gold"
                >
                  <Heart size={17} />
                </button>

                <a
                  href="/shop"
                  className="absolute bottom-3 left-3 right-3 flex items-center justify-center gap-2 bg-luxury-cream/95 px-3 py-3 text-[10px] font-semibold text-luxury-bg opacity-100 transition hover:bg-luxury-gold sm:translate-y-3 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
                >
                  <ShoppingBag size={15} /> VIEW COLLECTION
                </a>
              </div>

              <div className="pt-4">
                <span className="text-[9px] tracking-[2px] text-luxury-gold">
                  {product.category.toUpperCase()}
                </span>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <h3 className="font-display text-sm sm:text-base">
                    {product.name}
                  </h3>
                  <strong className="whitespace-nowrap text-xs text-luxury-gold">
                    {money(product.price)}
                  </strong>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section id="categories" className="bg-luxury-surface px-6 py-20 sm:px-10 lg:px-16 lg:py-28">
        <div className="mb-10">
          <span className="text-[10px] font-semibold tracking-[3px] text-luxury-gold">
            FIND YOUR SIGNATURE
          </span>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl">
            Shop by <em className="text-luxury-gold">category</em>
          </h2>
          <p className="mt-3 text-sm text-luxury-muted">
            Pieces for every side of you.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
          {categories.map((category, index) => (
            <motion.a
              href="/shop"
              key={category.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group relative aspect-[3/4] overflow-hidden bg-luxury-card"
            >
              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-4 right-4 flex items-center justify-between">
                <h3 className="font-display text-lg sm:text-xl">
                  {category.name}
                </h3>
                <ArrowUpRight className="text-luxury-gold" size={20} />
              </div>
            </motion.a>
          ))}
        </div>
      </section>

      {/* BRAND STORY */}
      <section className="grid bg-luxury-bg md:grid-cols-2">
        <div className="min-h-[330px] overflow-hidden md:min-h-[520px]">
          <img
            src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=1000"
            alt="Elegant jewelry collection"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col items-start justify-center px-8 py-16 sm:px-12 lg:px-16">
          <span className="text-[10px] font-semibold tracking-[3px] text-luxury-gold">
            THE ANJOLA'S TOUCH
          </span>

          <h2 className="mt-5 font-display text-4xl leading-tight sm:text-5xl">
            More than
            <br />
            jewellery. <em className="text-luxury-gold">A feeling.</em>
          </h2>

          <p className="mt-6 max-w-md text-sm leading-8 text-luxury-muted">
            We believe the right piece does more than complete an outfit.
            It tells your story, celebrates your individuality and makes
            ordinary moments feel extraordinary.
          </p>

          <a
            href="/about"
            className="mt-8 inline-flex items-center gap-4 bg-luxury-gold px-6 py-4 text-xs font-semibold text-luxury-bg transition hover:-translate-y-1 hover:bg-luxury-goldLight"
          >
            Discover our story <ArrowRight size={17} />
          </a>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="border-y border-luxury-border bg-luxury-surface px-6 py-20 text-center sm:py-24">
        <span className="text-[10px] font-semibold tracking-[3px] text-luxury-gold">
          A LITTLE LUXURY IN YOUR INBOX
        </span>

        <h2 className="mt-4 font-display text-4xl sm:text-5xl">
          Stay in the <em className="text-luxury-gold">know.</em>
        </h2>

        <p className="mt-4 text-sm text-luxury-muted">
          Be the first to discover new arrivals and special collections.
        </p>

        <form
          onSubmit={(event) => event.preventDefault()}
          className="mx-auto mt-9 flex max-w-md border-b border-luxury-gold"
        >
          <input
            type="email"
            required
            placeholder="Your email address"
            className="min-w-0 flex-1 bg-transparent px-2 py-4 text-sm text-luxury-cream outline-none placeholder:text-luxury-muted"
          />
          <button
            type="submit"
            aria-label="Subscribe"
            className="px-4 text-luxury-gold transition hover:text-luxury-goldLight"
          >
            <ArrowRight size={20} />
          </button>
        </form>
      </section>

      {/* FOOTER */}
      <footer className="flex flex-wrap items-center justify-between gap-6 px-7 py-12 sm:px-12 lg:px-16">
        <div>
          <h2 className="font-display text-xl tracking-[2px] text-luxury-gold">
            ANJOLA'S
          </h2>
          <span className="mt-1 block text-[9px] tracking-[4px]">
            J E W E L R Y
          </span>
          <p className="mt-3 text-xs text-luxury-muted">
            Elegance in every detail.
          </p>
        </div>

        <a
          href="#footer"
          aria-label="Instagram"
          className="text-luxury-gold transition hover:text-luxury-goldLight"
        >
          <Instagram size={20} />
        </a>

        <p id="footer" className="w-full border-t border-luxury-border pt-6 text-[10px] text-luxury-muted">
          © {new Date().getFullYear()} Anjola's Jewelry. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
