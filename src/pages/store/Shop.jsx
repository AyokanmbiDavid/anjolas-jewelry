
import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import { useCollections } from "../../context/CollectionContext";
import ProductCard from "../../components/products/ProductCard";

export default function Shop() {
  const { products } = useProducts();
  const { collections } = useCollections();
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get("category") || "All";

  const [category, setCategory] = useState(selectedCategory);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");

  const categories = [
    "All",
    ...collections
      .filter((collection) => collection.active !== false)
      .map((collection) => collection.name)
      .filter((name) => name.toLowerCase() !== "all"),
  ];

  useEffect(() => {
    setCategory(selectedCategory);
  }, [selectedCategory]);

  const handleCategoryChange = (newCategory) => {
    setCategory(newCategory);

    if (newCategory === "All") {
      setSearchParams({});
    } else {
      setSearchParams({ category: newCategory });
    }
  };

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesCategory =
        category === "All" ||
        String(product.category || "").toLowerCase() === category.toLowerCase();

      const matchesSearch =
        String(product.name || "").toLowerCase().includes(search.toLowerCase()) ||
        String(product.category || "").toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });

    if (sort === "low") {
      result = [...result].sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (sort === "high") {
      result = [...result].sort((a, b) => Number(b.price) - Number(a.price));
    }

    if (sort === "name") {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [products, category, search, sort]);

  return (
    <main className="min-h-screen bg-luxury-bg text-luxury-cream">
      {/* SHOP BANNER */}
      <section
        className="relative flex min-h-[280px] items-center overflow-hidden border-b border-luxury-border bg-cover bg-center px-7 py-16 sm:min-h-[330px] sm:px-12 lg:px-20"
        style={{
          backgroundImage: `
            linear-gradient(90deg, rgba(12,12,11,.96), rgba(12,12,11,.55)),
            url('https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=1600')
          `,
        }}
      >
        <div className="relative z-10 max-w-xl">
          <span className="text-[10px] font-semibold tracking-[3px] text-luxury-gold">
            THE ANJOLA'S COLLECTION
          </span>

          <h1 className="mt-5 font-display text-5xl font-normal sm:text-7xl">
            Find your <em className="text-luxury-gold">shine.</em>
          </h1>

          <p className="mt-5 max-w-sm text-sm leading-7 text-luxury-cream/70">
            Discover beautiful pieces selected to make every moment a little more special.
          </p>
        </div>
      </section>

      {/* SHOP CONTENT */}
      <section className="px-6 py-16 sm:px-10 lg:px-16 lg:py-20">
        <div>
          <span className="text-[10px] font-semibold tracking-[3px] text-luxury-gold">
            OUR COLLECTION
          </span>

          <h2 className="mt-3 font-display text-4xl sm:text-5xl">
            Shop <em className="text-luxury-gold">
              {category === "All" ? "all pieces" : category}
            </em>
          </h2>

          <p className="mt-3 text-sm text-luxury-muted">
            {category === "All"
              ? "Explore our collection of timeless accessories."
              : `Explore our beautiful ${category.toLowerCase()} collection.`}
          </p>
        </div>

        {/* SEARCH AND SORT */}
        <div className="mt-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex w-full items-center gap-3 border border-luxury-border bg-luxury-surface px-4 py-3 sm:max-w-md">
            <Search size={18} className="shrink-0 text-luxury-gold" />

            <input
              type="search"
              placeholder="Search jewelry..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm text-luxury-cream outline-none placeholder:text-luxury-muted"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="text-luxury-muted hover:text-luxury-gold"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <label className="flex items-center gap-3 border-b border-luxury-border py-3 text-luxury-gold">
            <SlidersHorizontal size={17} />

            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="bg-luxury-bg text-xs text-luxury-cream outline-none"
            >
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </label>
        </div>

        {/* CATEGORY FILTERS */}
        <div className="my-7 flex flex-wrap gap-2">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => handleCategoryChange(item)}
              className={`border px-5 py-3 text-[11px] transition ${
                category === item
                  ? "border-luxury-gold bg-luxury-gold text-luxury-bg"
                  : "border-luxury-border text-luxury-muted hover:border-luxury-gold hover:text-luxury-gold"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* RESULTS */}
        <div className="mb-7 flex justify-between gap-4 border-t border-luxury-border py-5 text-[10px] tracking-wider text-luxury-muted">
          <span>
            Showing{" "}
            <strong className="text-luxury-gold">{filteredProducts.length}</strong>{" "}
            pieces
          </span>

          <span>
            {category === "All" ? "ALL CATEGORIES" : category.toUpperCase()}
          </span>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="flex min-h-[280px] flex-col items-center justify-center text-center">
            <Search size={30} className="text-luxury-gold" />

            <h3 className="mt-5 font-display text-2xl">No pieces found</h3>

            <p className="mt-2 text-sm text-luxury-muted">
              Try another search or choose a different category.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                handleCategoryChange("All");
              }}
              className="mt-6 border border-luxury-gold px-6 py-3 text-xs text-luxury-gold transition hover:bg-luxury-gold hover:text-luxury-bg"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
