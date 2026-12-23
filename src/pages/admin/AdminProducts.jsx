import { useEffect, useRef, useState } from "react";
import {
  Plus, Search, Edit, Trash2, X, Package, ImagePlus,
  CheckCircle, AlertCircle, Tag,
} from "lucide-react";
import { useProducts } from "../../context/ProductContext";

const emptyProduct = {
  name: "",
  category: "Necklaces",
  price: "",
  compareAtPrice: "",
  image: "",
  description: "",
  stock: "",
};

const categories = ["Necklaces", "Rings", "Bracelets", "Earrings"];

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const getDiscount = (price, compareAtPrice) => {
  const current = Number(price);
  const original = Number(compareAtPrice);

  if (!original || original <= current) return 0;

  return Math.round(((original - current) / original) * 100);
};

export default function AdminProducts() {
  const { products, setProducts } = useProducts();

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [toast, setToast] = useState(null);

  const toastTimer = useRef(null);

  const showToast = (message, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    return () => clearTimeout(toastTimer.current);
  }, []);

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase()) ||
    product.category.toLowerCase().includes(search.toLowerCase())
  );

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyProduct);
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      category: product.category || "Necklaces",
      price: product.price ?? "",
      compareAtPrice: product.compareAtPrice ?? "",
      image: product.image || "",
      description: product.description || "",
      stock: product.stock ?? "",
    });
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image.", "error");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showToast("Image must be smaller than 2MB.", "error");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setForm((current) => ({ ...current, image: reader.result }));
      showToast("Image selected successfully.");
    };

    reader.onerror = () => {
      showToast("Could not read this image.", "error");
    };

    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const price = Number(form.price);
    const compareAtPrice = form.compareAtPrice === ""
      ? null
      : Number(form.compareAtPrice);
    const stock = Number(form.stock);

    if (
      !form.name.trim() ||
      !Number.isFinite(price) ||
      price <= 0 ||
      form.stock === "" ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      showToast("Enter a valid name, price and stock.", "error");
      return;
    }

    if (
      compareAtPrice !== null &&
      (!Number.isFinite(compareAtPrice) || compareAtPrice <= price)
    ) {
      showToast(
        "Compare at price must be higher than selling price.",
        "error"
      );
      return;
    }

    if (!form.image) {
      showToast("Please choose a product image.", "error");
      return;
    }

    const productData = {
      ...form,
      name: form.name.trim(),
      price,
      compareAtPrice,
      stock,
    };

    if (editingId !== null) {
      setProducts((current) =>
        current.map((product) =>
          product.id === editingId
            ? { ...product, ...productData }
            : product
        )
      );

      showToast("Product updated successfully.");
    } else {
      const timestamp = Date.now();
      const slug = form.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      setProducts((current) => [
        {
          ...productData,
          id: `product-${timestamp}`,
          slug: `${slug}-${timestamp}`,
        },
        ...current,
      ]);

      showToast("Product added successfully.");
    }

    setShowForm(false);
    setForm(emptyProduct);
    setEditingId(null);
  };

  const deleteProduct = (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    setProducts((current) =>
      current.filter((product) => product.id !== id)
    );

    showToast("Product deleted successfully.");
  };

  const discountedProducts = products.filter(
    (product) => Number(product.compareAtPrice) > Number(product.price)
  ).length;

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* TOAST */}
      {toast && (
        <div
          role="status"
          className={`fixed right-4 top-5 z-[100] flex max-w-[calc(100%-2rem)] items-center gap-3 border px-5 py-4 shadow-xl ${
            toast.type === "error"
              ? "border-red-400/30 bg-[#241514] text-red-300"
              : "border-luxury-gold/30 bg-luxury-surface text-luxury-cream"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle size={19} className="shrink-0 text-red-400" />
          ) : (
            <CheckCircle size={19} className="shrink-0 text-luxury-gold" />
          )}

          <p className="text-sm">{toast.message}</p>

          <button
            onClick={() => {
              clearTimeout(toastTimer.current);
              setToast(null);
            }}
            className="ml-2 text-luxury-muted hover:text-white"
            aria-label="Close notification"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs uppercase tracking-[3px] text-luxury-gold">
            Store Management
          </p>

          <h1 className="mt-2 font-serif text-3xl sm:text-4xl">
            Products
          </h1>

          <p className="mt-2 text-sm text-luxury-muted">
            Add, edit and manage your jewelry collection.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 bg-luxury-gold px-5 py-3 text-sm font-semibold text-luxury-bg hover:bg-luxury-goldLight"
        >
          <Plus size={18} /> Add Product
        </button>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="border border-luxury-gold/20 bg-luxury-surface p-5">
          <p className="text-sm text-luxury-muted">Total Products</p>
          <p className="mt-3 text-3xl font-semibold">{products.length}</p>
        </div>

        <div className="border border-luxury-gold/20 bg-luxury-surface p-5">
          <p className="text-sm text-luxury-muted">In Stock</p>
          <p className="mt-3 text-3xl font-semibold">
            {products.filter((p) => p.stock > 0).length}
          </p>
        </div>

        <div className="border border-luxury-gold/20 bg-luxury-surface p-5">
          <p className="text-sm text-luxury-muted">Out of Stock</p>
          <p className="mt-3 text-3xl font-semibold">
            {products.filter((p) => p.stock === 0).length}
          </p>
        </div>

        <div className="border border-luxury-gold/20 bg-luxury-surface p-5">
          <p className="text-sm text-luxury-muted">Discounted Products</p>
          <p className="mt-3 text-3xl font-semibold">
            {discountedProducts}
          </p>
        </div>
      </div>

      {/* PRODUCT LIST */}
      <div className="border border-luxury-gold/20 bg-luxury-surface p-5 sm:p-6">
        <div className="relative mb-6 w-full sm:max-w-sm">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-muted"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full border border-luxury-gold/20 bg-luxury-bg py-3 pl-10 pr-4 text-sm outline-none focus:border-luxury-gold"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((product) => {
            const discount = getDiscount(
              product.price,
              product.compareAtPrice
            );

            return (
              <div
                key={product.id}
                className="overflow-hidden border border-luxury-gold/20 bg-luxury-bg"
              >
                <div className="relative">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-56 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-56 items-center justify-center bg-luxury-card">
                      <Package size={40} className="text-luxury-muted" />
                    </div>
                  )}

                  {discount > 0 && (
                    <span className="absolute left-3 top-3 bg-luxury-gold px-3 py-1 text-xs font-semibold text-luxury-bg">
                      {discount}% OFF
                    </span>
                  )}
                </div>

                <div className="space-y-3 p-5">
                  <div>
                    <p className="text-xs text-luxury-gold">
                      {product.category}
                    </p>

                    <h3 className="mt-1 font-serif text-xl">
                      {product.name}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">
                      {formatPrice(product.price)}
                    </p>

                    {discount > 0 && (
                      <p className="text-sm text-luxury-muted line-through">
                        {formatPrice(product.compareAtPrice)}
                      </p>
                    )}
                  </div>

                  <p
                    className={`text-xs ${
                      product.stock > 0
                        ? "text-green-400"
                        : "text-red-400"
                    }`}
                  >
                    {product.stock > 0
                      ? `${product.stock} in stock`
                      : "Out of stock"}
                  </p>

                  <div className="flex gap-2 border-t border-luxury-gold/10 pt-4">
                    <button
                      onClick={() => openEditForm(product)}
                      className="flex flex-1 items-center justify-center gap-2 border border-luxury-gold/30 py-2 text-sm hover:border-luxury-gold"
                    >
                      <Edit size={15} /> Edit
                    </button>

                    <button
                      onClick={() => deleteProduct(product.id)}
                      className="flex items-center justify-center border border-red-400/20 px-4 text-red-400 hover:bg-red-400/10"
                      aria-label={`Delete ${product.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredProducts.length === 0 && (
          <div className="py-12 text-center text-sm text-luxury-muted">
            No products found.
          </div>
        )}
      </div>

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4">
          <div className="my-auto w-full max-w-2xl border border-luxury-gold/30 bg-luxury-surface p-5 sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[3px] text-luxury-gold">
                  Product Management
                </p>

                <h2 className="mt-2 font-serif text-2xl">
                  {editingId !== null ? "Edit Product" : "Add New Product"}
                </h2>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="p-2 text-luxury-muted hover:text-white"
                aria-label="Close form"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* NAME AND CATEGORY */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-luxury-muted">
                    Product Name
                  </label>

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Golden Necklace"
                    className="w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-luxury-muted">
                    Category
                  </label>

                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className="w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold"
                  >
                    {categories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* PRICES */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-luxury-muted">
                    Selling Price (₦)
                  </label>

                  <input
                    name="price"
                    type="number"
                    min="1"
                    value={form.price}
                    onChange={handleChange}
                    required
                    placeholder="45000"
                    className="w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm text-luxury-muted">
                    <Tag size={15} className="text-luxury-gold" />
                    Compare At Price (₦)
                  </label>

                  <input
                    name="compareAtPrice"
                    type="number"
                    min="1"
                    value={form.compareAtPrice}
                    onChange={handleChange}
                    placeholder="60000"
                    className="w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold"
                  />

                  <p className="mt-2 text-xs text-luxury-muted">
                    Optional. Must be higher than the selling price.
                  </p>
                </div>
              </div>

              {/* DISCOUNT PREVIEW */}
              {Number(form.price) > 0 &&
                Number(form.compareAtPrice) > Number(form.price) && (
                  <div className="flex items-center justify-between border border-luxury-gold/20 bg-luxury-bg p-4">
                    <div>
                      <p className="text-xs text-luxury-muted">
                        Discount Preview
                      </p>

                      <p className="mt-1 text-sm text-luxury-cream">
                        {formatPrice(form.price)}

                        <span className="ml-2 text-luxury-muted line-through">
                          {formatPrice(form.compareAtPrice)}
                        </span>
                      </p>
                    </div>

                    <span className="bg-luxury-gold px-3 py-2 text-xs font-semibold text-luxury-bg">
                      {getDiscount(
                        Number(form.price),
                        Number(form.compareAtPrice)
                      )}% OFF
                    </span>
                  </div>
                )}

              {/* STOCK */}
              <div>
                <label className="mb-2 block text-sm text-luxury-muted">
                  Stock Quantity
                </label>

                <input
                  name="stock"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={handleChange}
                  required
                  placeholder="10"
                  className="w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold"
                />
              </div>

              {/* IMAGE */}
              <div>
                <label className="mb-2 block text-sm text-luxury-muted">
                  Product Image
                </label>

                <label className="flex cursor-pointer items-center justify-center gap-3 border border-dashed border-luxury-gold/40 bg-luxury-bg p-6 text-sm text-luxury-cream hover:border-luxury-gold">
                  <ImagePlus size={22} className="text-luxury-gold" />
                  Choose Image From Gallery

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>

                <p className="mt-2 text-xs text-luxury-muted">
                  Maximum image size: 2MB.
                </p>
              </div>

              {form.image && (
                <div>
                  <p className="mb-2 text-sm text-luxury-muted">
                    Image Preview
                  </p>

                  <div className="relative inline-block">
                    <img
                      src={form.image}
                      alt="Product preview"
                      className="h-40 w-40 border border-luxury-gold/20 object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setForm((current) => ({
                          ...current,
                          image: "",
                        }));
                        showToast("Image removed.");
                      }}
                      className="absolute right-2 top-2 bg-red-500 p-2 text-white"
                      aria-label="Remove image"
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>
              )}

              {/* DESCRIPTION */}
              <div>
                <label className="mb-2 block text-sm text-luxury-muted">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Describe this jewelry piece..."
                  className="w-full resize-none border border-luxury-gold/20 bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold"
                />
              </div>

              {/* ACTIONS */}
              <div className="flex flex-col-reverse gap-3 border-t border-luxury-gold/10 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="border border-luxury-gold/30 px-5 py-3 text-sm hover:border-luxury-gold"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="bg-luxury-gold px-6 py-3 text-sm font-semibold text-luxury-bg hover:bg-luxury-goldLight"
                >
                  {editingId !== null ? "Save Changes" : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}