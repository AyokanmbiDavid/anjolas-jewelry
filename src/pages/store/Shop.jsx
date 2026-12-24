
import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X, CalendarDays } from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import { useCollections } from "../../context/CollectionContext";
import ProductCard from "../../components/products/ProductCard";
import { getEvents } from "../../services/productService";

export default function Shop() {
  const { products = [] } = useProducts();
  const { collections = [] } = useCollections();
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get("category") || "All";
  const [category, setCategory] = useState(selectedCategory);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [events, setEvents] = useState([]);

  useEffect(() => {
    setCategory(selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    let mounted = true;
    getEvents()
      .then((data) => {
        if (mounted) setEvents(data || []);
      })
      .catch((error) => console.error("Could not load product events:", error));
    return () => { mounted = false; };
  }, []);

  const activeCollections = useMemo(
    () => collections.filter((collection) => collection.active !== false),
    [collections]
  );

  const categories = [
    "All",
    ...activeCollections
      .map((collection) => collection.name)
      .filter((name) => name && name.toLowerCase() !== "all"),
  ];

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
      const collection = activeCollections.find(
        (item) => item.id === product.collectionId
      );

      const productCollection = collection?.name || product.category || "";
      const matchesCategory =
        category === "All" ||
        String(productCollection).toLowerCase() === category.toLowerCase();

      const searchText = search.trim().toLowerCase();
      const matchesSearch =
        String(product.name || "").toLowerCase().includes(searchText) ||
        String(product.category || "").toLowerCase().includes(searchText) ||
        String(productCollection).toLowerCase().includes(searchText);

      const price = Number(product.price) || 0;
      const matchesMin = minPrice === "" || price >= Number(minPrice);
      const matchesMax = maxPrice === "" || price <= Number(maxPrice);

      return matchesCategory && matchesSearch && matchesMin && matchesMax;
    });

    if (sort === "low") result = [...result].sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "high") result = [...result].sort((a, b) => Number(b.price) - Number(a.price));
    if (sort === "name") result = [...result].sort((a, b) => a.name.localeCompare(b.name));

    return result;
  }, [products, activeCollections, category, search, minPrice, maxPrice, sort]);

  const clearFilters = () => {
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    setSort("featured");
    handleCategoryChange("All");
  };

  const formatPrice = (value) =>
    new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 }).format(Number(value) || 0);

  return (
    <main className="min-h-screen bg-luxury-bg text-luxury-cream">
      {/* SHOP BANNER */}
      <section
        className="relative flex min-h-[280px] items-center overflow-hidden border-b border-luxury-border bg-cover bg-center px-7 py-16 sm:min-h-[330px] sm:px-12 lg:px-20"
        style={{
          backgroundImage: "linear-gradient(90deg, rgba(12,12,11,.96), rgba(12,12,11,.55)), url('https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=1600')",
        }}
      >
        <div className="relative z-10 max-w-xl">
          <span className="text-[10px] font-semibold tracking-[3px] text-luxury-gold">THE ANJOLA'S COLLECTION</span>
          <h1 className="mt-5 font-display text-5xl font-normal sm:text-7xl">Find your <em className="text-luxury-gold">shine.</em></h1>
          <p className="mt-5 max-w-sm text-sm leading-7 text-luxury-cream/70">
            Discover beautiful pieces selected to make every moment a little more special.
          </p>
        </div>
      </section>

      {/* SHOP CONTENT */}
      <section className="px-6 py-16 sm:px-10 lg:px-16 lg:py-20">
        <div>
          <span className="text-[10px] font-semibold tracking-[3px] text-luxury-gold">OUR COLLECTION</span>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl">
            Shop <em className="text-luxury-gold">{category === "All" ? "all pieces" : category}</em>
          </h2>
          <p className="mt-3 text-sm text-luxury-muted">
            {category === "All" ? "Explore our collection of timeless accessories." : `Explore our beautiful ${category.toLowerCase()} collection.`}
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
              <button type="button" onClick={() => setSearch("")} aria-label="Clear search" className="text-luxury-muted hover:text-luxury-gold">
                <X size={16} />
              </button>
            )}
          </div>

          <label className="flex items-center gap-3 border-b border-luxury-border py-3 text-luxury-gold">
            <SlidersHorizontal size={17} />
            <select value={sort} onChange={(event) => setSort(event.target.value)} className="bg-luxury-bg text-xs text-luxury-cream outline-none">
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </label>
        </div>

        {/* PRICE FILTERS */}
        <div className="mt-7 border border-luxury-border bg-luxury-surface p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2 text-[10px] font-semibold tracking-[2px] text-luxury-gold">
            <SlidersHorizontal size={15} />
            FILTER BY PRICE
          </div>
          <div className="grid grid-cols-2 gap-3 sm:max-w-xl">
            <label className="block">
              <span className="mb-2 block text-[10px] tracking-wider text-luxury-muted">MINIMUM PRICE (₦)</span>
              <input
                type="number"
                min="0"
                placeholder="Minimum"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
                className="w-full border border-luxury-border bg-luxury-bg px-4 py-3 text-sm text-luxury-cream outline-none focus:border-luxury-gold"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-[10px] tracking-wider text-luxury-muted">MAXIMUM PRICE (₦)</span>
              <input
                type="number"
                min="0"
                placeholder="Maximum"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                className="w-full border border-luxury-border bg-luxury-bg px-4 py-3 text-sm text-luxury-cream outline-none focus:border-luxury-gold"
              />
            </label>
          </div>
          {minPrice !== "" && maxPrice !== "" && Number(minPrice) > Number(maxPrice) && (
            <p className="mt-3 text-xs text-red-400">Minimum price cannot be greater than maximum price.</p>
          )}
        </div>

        {/* COLLECTION FILTERS */}
        <div className="my-7">
          <p className="mb-3 text-[10px] font-semibold tracking-[2px] text-luxury-gold">SHOP BY COLLECTION</p>
          <div className="flex flex-wrap gap-2">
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
        </div>

        {/* RESULTS */}
        <div className="mb-7 flex flex-wrap justify-between gap-4 border-t border-luxury-border py-5 text-[10px] tracking-wider text-luxury-muted">
          <span>
            Showing <strong className="text-luxury-gold">{filteredProducts.length}</strong> pieces
          </span>
          <span>{category === "All" ? "ALL COLLECTIONS" : category.toUpperCase()}</span>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-6">
            {filteredProducts.map((product) => {
              const event = events.find((item) => item.id === product.eventId);
              return <ProductCard key={product.id} product={product} event={event} />;
            })}
          </div>
        ) : (
          <div className="flex min-h-[280px] flex-col items-center justify-center text-center">
            <Search size={30} className="text-luxury-gold" />
            <h3 className="mt-5 font-display text-2xl">No pieces found</h3>
            <p className="mt-2 text-sm text-luxury-muted">Try another search, collection or price range.</p>
            <button type="button" onClick={clearFilters} className="mt-6 border border-luxury-gold px-6 py-3 text-xs text-luxury-gold transition hover:bg-luxury-gold hover:text-luxury-bg">
              CLEAR FILTERS
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
