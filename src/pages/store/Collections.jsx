
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import { useCollections } from "../../context/CollectionContext";

const descriptions = {
  Necklaces: "Elegant pieces that make every moment shine.",
  Rings: "Beautiful details, timeless expressions.",
  Bracelets: "The perfect finishing touch for every look.",
  Earrings: "A little brilliance makes a big statement.",
};

export default function Collections() {
  const { products = [], loadingProducts, productError } = useProducts();
  const { collections = [] } = useCollections();

  const activeCollections = useMemo(
    () => collections.filter((collection) => collection.active !== false),
    [collections]
  );

  const getCollectionProducts = (collection) =>
    products.filter((product) => {
      if (product.collectionId && collection.id) {
        return product.collectionId === collection.id;
      }
      return String(product.category || "").toLowerCase() ===
        String(collection.name || "").toLowerCase();
    });

  return (
    <main className="min-h-screen bg-luxury-bg text-luxury-cream">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 lg:px-12">
        <section className="relative mb-16 overflow-hidden border border-luxury-border bg-luxury-surface px-6 py-16 text-center sm:py-24">
          <div className="absolute inset-0 bg-gradient-to-b from-luxury-gold/10 to-transparent" />
          <div className="relative">
            <Sparkles size={25} className="mx-auto mb-6 text-luxury-gold" />
            <p className="mb-4 text-xs uppercase tracking-[0.35em] text-luxury-gold">Discover your style</p>
            <h1 className="font-serif text-4xl sm:text-6xl">Our Collections</h1>
            <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-luxury-muted">
              Explore carefully selected pieces designed to bring elegance, beauty and timeless charm to every occasion.
            </p>
          </div>
        </section>

        <div className="mb-8 flex items-end justify-between border-b border-luxury-border pb-5">
          <div>
            <p className="mb-2 text-xs uppercase tracking-[0.3em] text-luxury-gold">Find your favourite</p>
            <h2 className="font-serif text-2xl sm:text-3xl">Shop by Collection</h2>
          </div>
          <span className="text-xs text-luxury-muted">
            {String(activeCollections.length).padStart(2, "0")} Collections
          </span>
        </div>

        {loadingProducts ? (
          <div className="border border-luxury-border bg-luxury-surface px-6 py-16 text-center">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin border-2 border-luxury-gold/30 border-t-luxury-gold" />
            <p className="text-sm text-luxury-muted">Loading collections...</p>
          </div>
        ) : productError ? (
          <div className="border border-red-400/30 bg-luxury-surface px-6 py-12 text-center">
            <p className="text-sm text-red-400">Products could not be loaded. Please refresh the page.</p>
          </div>
        ) : activeCollections.length === 0 ? (
          <div className="border border-luxury-gold/20 bg-luxury-surface px-6 py-16 text-center">
            <Sparkles size={32} className="mx-auto mb-4 text-luxury-gold" />
            <h3 className="font-serif text-2xl">No Collections Available</h3>
            <p className="mt-3 text-sm text-luxury-muted">
              New collections will appear here when they are added.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {activeCollections.map((collection, index) => {
              const collectionProducts = getCollectionProducts(collection);
              const image = collection.image ||
                collectionProducts.find((product) => product.image)?.image ||
                collectionProducts.find((product) => product.images?.length)?.images[0];

              return (
                <Link
                  key={collection.id || collection.name}
                  to={`/shop?category=${encodeURIComponent(collection.name)}`}
                  className="group relative block overflow-hidden border border-luxury-border bg-luxury-card"
                >
                  <div className="relative aspect-[5/4] overflow-hidden bg-luxury-surface">
                    {image ? (
                      <img
                        src={image}
                        alt={`${collection.name} collection`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Sparkles size={42} className="text-luxury-gold/40" />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                    <span className="absolute left-5 top-5 text-xs tracking-widest text-white/70">
                      COLLECTION {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between p-5 sm:p-7">
                      <div className="min-w-0">
                        <h3 className="font-serif text-3xl text-white sm:text-4xl">{collection.name}</h3>
                        <p className="mt-2 max-w-xs text-xs leading-5 text-white/75 sm:text-sm">
                          {collection.description || descriptions[collection.name] ||
                            `Explore our beautiful ${collection.name.toLowerCase()} collection.`}
                        </p>
                        <p className="mt-4 text-[10px] uppercase tracking-widest text-luxury-gold">
                          {collectionProducts.length} {collectionProducts.length === 1 ? "piece" : "pieces"}
                        </p>
                      </div>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-white/50 text-white transition group-hover:border-luxury-gold group-hover:bg-luxury-gold group-hover:text-luxury-bg">
                        <ArrowUpRight size={20} />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <section className="mt-16 border border-luxury-border px-6 py-12 text-center sm:px-12">
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-luxury-gold">Anjola's Jewelry</p>
          <h2 className="font-serif text-2xl sm:text-3xl">Elegance in Every Detail</h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-luxury-muted">
            Find the perfect piece that reflects your personality and makes your style unforgettable.
          </p>
          <Link
            to="/shop"
            className="mt-7 inline-flex items-center gap-3 bg-luxury-gold px-8 py-4 text-xs font-semibold uppercase tracking-widest text-luxury-bg transition hover:bg-luxury-goldLight"
          >
            Explore All Products
            <ArrowUpRight size={16} />
          </Link>
        </section>
      </div>
    </main>
  );
}
