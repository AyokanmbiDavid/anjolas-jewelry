
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus, Search, Edit, Trash2, X, Package, ImagePlus,
  CheckCircle, AlertCircle, Tag, Star, CalendarDays,
  LoaderCircle, Eye, EyeOff,
} from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import { useCollections } from "../../context/CollectionContext";
import {
  createProduct, updateProduct, deleteProduct as removeProduct,
  getEvents, uploadProductImages,
} from "../../services/productService";

const emptyProduct = {
  name: "", collectionId: "", price: "", compareAtPrice: "",
  description: "", stock: "", isNewArrival: false, isActive: true, eventId: "",
};

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency", currency: "NGN", maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const getDiscount = (price, compareAtPrice) => {
  const current = Number(price);
  const original = Number(compareAtPrice);
  if (!original || original <= current) return 0;
  return Math.round(((original - current) / original) * 100);
};

export default function AdminProducts() {
  const { products, loadingProducts, productError, refreshProducts } = useProducts();
  const { collections, loading: loadingCollections } = useCollections();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [events, setEvents] = useState([]);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const fileInputRef = useRef(null);

  const showToast = (message, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  useEffect(() => {
    getEvents()
      .then(setEvents)
      .catch((error) => {
        console.error("Could not load events:", error);
        showToast("Could not load events.", "error");
      });
  }, []);

  const filteredProducts = products.filter((product) =>
    product.name?.toLowerCase().includes(search.toLowerCase()) ||
    product.category?.toLowerCase().includes(search.toLowerCase()) ||
    collections.find((item) => item.id === product.collectionId)?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const openAddForm = () => {
    setEditingId(null);
    setForm({
      ...emptyProduct,
      collectionId: collections.find((item) => item.active !== false)?.id || "",
    });
    setSelectedFiles([]);
    setExistingImages([]);
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      collectionId: product.collectionId || "",
      price: product.price ?? "",
      compareAtPrice: product.compareAtPrice ?? "",
      description: product.description || "",
      stock: product.stock ?? "",
      isNewArrival: Boolean(product.isNewArrival),
      isActive: product.isActive !== false,
      eventId: product.eventId || "",
    });
    setExistingImages(product.images?.length ? product.images : product.image ? [product.image] : []);
    setSelectedFiles([]);
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setEditingId(null);
    setForm(emptyProduct);
    setSelectedFiles([]);
    setExistingImages([]);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const validTypes = ["image/jpeg", "image/png", "image/webp"];

    if (files.some((file) => !validTypes.includes(file.type))) {
      showToast("Use JPG, PNG or WebP images only.", "error");
      e.target.value = "";
      return;
    }
    if (files.some((file) => file.size > 5 * 1024 * 1024)) {
      showToast("Each image must be smaller than 5MB.", "error");
      e.target.value = "";
      return;
    }

    setSelectedFiles((current) => [...current, ...files]);
    showToast(`${files.length} image(s) selected.`);
    e.target.value = "";
  };

  const removeExistingImage = (index) =>
    setExistingImages((current) => current.filter((_, i) => i !== index));

  const removeSelectedImage = (index) =>
    setSelectedFiles((current) => current.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const price = Number(form.price);
    const compareAtPrice = form.compareAtPrice === "" ? null : Number(form.compareAtPrice);
    const stock = Number(form.stock);
    const selectedCollection = collections.find((item) => item.id === form.collectionId);

    if (!form.name.trim()) return showToast("Enter a product name.", "error");
    if (!selectedCollection) return showToast("Please select a collection.", "error");
    if (!Number.isFinite(price) || price <= 0) return showToast("Enter a valid selling price.", "error");
    if (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice <= price)) {
      return showToast("Compare at price must be higher than selling price.", "error");
    }
    if (form.stock === "" || !Number.isInteger(stock) || stock < 0) {
      return showToast("Enter a valid stock quantity.", "error");
    }
    if (!existingImages.length && !selectedFiles.length) {
      return showToast("Please add at least one product image.", "error");
    }

    setSaving(true);
    try {
      let uploadedImages = [];
      if (selectedFiles.length) {
        showToast("Uploading product images...");
        uploadedImages = await uploadProductImages(selectedFiles);
      }

      const productData = {
        name: form.name.trim(),
        collectionId: selectedCollection.id,
        category: selectedCollection.name,
        price,
        compareAtPrice,
        stock,
        description: form.description.trim(),
        isNewArrival: form.isNewArrival,
        isActive: form.isActive,
        eventId: form.eventId || null,
        images: [...existingImages, ...uploadedImages],
      };

      if (editingId) {
        await updateProduct(editingId, productData);
        showToast("Product updated successfully.");
      } else {
        await createProduct(productData);
        showToast("Product added successfully.");
      }

      await refreshProducts();
      setShowForm(false);
      setEditingId(null);
      setForm(emptyProduct);
      setSelectedFiles([]);
      setExistingImages([]);
    } catch (error) {
      console.error("Product save error:", error);
      showToast(error.message || "Could not save product.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    setDeletingId(id);
    try {
      await removeProduct(id);
      await refreshProducts();
      showToast("Product deleted successfully.");
    } catch (error) {
      console.error("Product delete error:", error);
      showToast(error.message || "Could not delete product.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const discountedProducts = products.filter((p) => Number(p.compareAtPrice) > Number(p.price)).length;
  const inStock = products.filter((p) => p.stock > 0).length;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            role="status"
            className={`fixed right-4 top-5 z-[100] flex max-w-[calc(100%-2rem)] items-center gap-3 border px-5 py-4 shadow-xl ${toast.type === "error" ? "border-red-400/30 bg-[#241514] text-red-300" : "border-luxury-gold/30 bg-luxury-surface text-luxury-cream"}`}
          >
            {toast.type === "error" ? <AlertCircle size={19} className="shrink-0 text-red-400" /> : <CheckCircle size={19} className="shrink-0 text-luxury-gold" />}
            <p className="text-sm">{toast.message}</p>
            <button type="button" onClick={() => { clearTimeout(toastTimer.current); setToast(null); }} className="ml-2 text-luxury-muted hover:text-white" aria-label="Close notification"><X size={17} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs uppercase tracking-[3px] text-luxury-gold">Store Management</p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl">Products</h1>
          <p className="mt-2 text-sm text-luxury-muted">Add, edit and manage your jewelry collection.</p>
        </div>
        <button onClick={openAddForm} disabled={loadingCollections || !collections.some((c) => c.active !== false)} className="flex items-center justify-center gap-2 bg-luxury-gold px-5 py-3 text-sm font-semibold text-luxury-bg hover:bg-luxury-goldLight disabled:opacity-50">
          <Plus size={18} /> Add Product
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Total Products", products.length],
          ["In Stock", inStock],
          ["Out of Stock", products.length - inStock],
          ["Discounted Products", discountedProducts],
        ].map(([label, value]) => (
          <div key={label} className="border border-luxury-gold/20 bg-luxury-surface p-5">
            <p className="text-sm text-luxury-muted">{label}</p>
            <p className="mt-3 text-3xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="border border-luxury-gold/20 bg-luxury-surface p-5 sm:p-6">
        <div className="relative mb-6 w-full sm:max-w-sm">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-muted" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products or collections..." className="w-full border border-luxury-gold/20 bg-luxury-bg py-3 pl-10 pr-4 text-sm outline-none focus:border-luxury-gold" />
        </div>

        {loadingProducts ? (
          <div className="flex items-center justify-center gap-3 py-16 text-sm text-luxury-muted"><LoaderCircle size={20} className="animate-spin text-luxury-gold" />Loading products...</div>
        ) : productError ? (
          <div className="py-12 text-center">
            <p className="text-sm text-red-400">{productError}</p>
            <button onClick={refreshProducts} className="mt-4 border border-luxury-gold/30 px-5 py-2 text-sm hover:border-luxury-gold">Try Again</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map((product) => {
              const discount = getDiscount(product.price, product.compareAtPrice);
              const collectionName = collections.find((c) => c.id === product.collectionId)?.name || product.category || "Unassigned";
              return (
                <div key={product.id} className="overflow-hidden border border-luxury-gold/20 bg-luxury-bg">
                  <div className="relative">
                    {product.image ? <img src={product.image} alt={product.name} className="h-56 w-full object-cover" /> : <div className="flex h-56 items-center justify-center bg-luxury-card"><Package size={40} className="text-luxury-muted" /></div>}
                    {discount > 0 && <span className="absolute left-3 top-3 bg-luxury-gold px-3 py-1 text-xs font-semibold text-luxury-bg">{discount}% OFF</span>}
                    {product.isNewArrival && <span className="absolute right-3 top-3 flex items-center gap-1 bg-luxury-surface px-3 py-1 text-xs text-luxury-gold"><Star size={12} /> NEW</span>}
                  </div>
                  <div className="space-y-3 p-5">
                    <div>
                      <p className="text-xs text-luxury-gold">{collectionName}</p>
                      <h3 className="mt-1 font-serif text-xl">{product.name}</h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{formatPrice(product.price)}</p>
                      {discount > 0 && <p className="text-sm text-luxury-muted line-through">{formatPrice(product.compareAtPrice)}</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className={product.stock > 0 ? "text-green-400" : "text-red-400"}>{product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}</span>
                      <span className={product.isActive ? "text-green-400" : "text-red-400"}>{product.isActive ? "Active" : "Hidden"}</span>
                    </div>
                    <div className="flex gap-2 border-t border-luxury-gold/10 pt-4">
                      <button onClick={() => openEditForm(product)} className="flex flex-1 items-center justify-center gap-2 border border-luxury-gold/30 py-2 text-sm hover:border-luxury-gold"><Edit size={15} /> Edit</button>
                      <button onClick={() => handleDelete(product.id)} disabled={deletingId === product.id} className="flex items-center justify-center border border-red-400/20 px-4 text-red-400 hover:bg-red-400/10 disabled:opacity-50" aria-label={`Delete ${product.name}`}>
                        {deletingId === product.id ? <LoaderCircle size={16} className="animate-spin" /> : <Trash2 size={16} />}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {!loadingProducts && !productError && filteredProducts.length === 0 && <div className="py-12 text-center text-sm text-luxury-muted">No products found.</div>}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4">
          <div className="my-auto max-h-[95vh] w-full max-w-2xl overflow-y-auto border border-luxury-gold/30 bg-luxury-surface p-5 sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[3px] text-luxury-gold">Product Management</p>
                <h2 className="mt-2 font-serif text-2xl">{editingId ? "Edit Product" : "Add New Product"}</h2>
              </div>
              <button onClick={closeForm} disabled={saving} className="p-2 text-luxury-muted hover:text-white" aria-label="Close form"><X size={22} /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-luxury-muted">Product Name</label>
                  <input name="name" value={form.name} onChange={handleChange} required placeholder="e.g. Golden Necklace" className="w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold" />
                </div>
                <div>
                  <label className="mb-2 block text-sm text-luxury-muted">Collection</label>
                  <select name="collectionId" value={form.collectionId} onChange={handleChange} required className="w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold">
                    <option value="">Select a collection</option>
                    {collections.filter((c) => c.active !== false || c.id === form.collectionId).map((collection) => (
                      <option key={collection.id} value={collection.id}>{collection.name}{collection.active === false ? " (Hidden)" : ""}</option>
                    ))}
                  </select>
                  {!loadingCollections && collections.length === 0 && <p className="mt-2 text-xs text-red-400">Create a collection before adding products.</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-luxury-muted">Selling Price (₦)</label>
                  <input name="price" type="number" min="1" step="0.01" value={form.price} onChange={handleChange} required placeholder="45000" className="w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold" />
                </div>
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm text-luxury-muted"><Tag size={15} className="text-luxury-gold" />Compare At Price (₦)</label>
                  <input name="compareAtPrice" type="number" min="1" step="0.01" value={form.compareAtPrice} onChange={handleChange} placeholder="60000" className="w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold" />
                  <p className="mt-2 text-xs text-luxury-muted">Optional. Must be higher than the selling price.</p>
                </div>
              </div>

              {Number(form.price) > 0 && Number(form.compareAtPrice) > Number(form.price) && (
                <div className="flex items-center justify-between border border-luxury-gold/20 bg-luxury-bg p-4">
                  <div>
                    <p className="text-xs text-luxury-muted">Discount Preview</p>
                    <p className="mt-1 text-sm text-luxury-cream">{formatPrice(form.price)} <span className="ml-2 text-luxury-muted line-through">{formatPrice(form.compareAtPrice)}</span></p>
                  </div>
                  <span className="bg-luxury-gold px-3 py-2 text-xs font-semibold text-luxury-bg">{getDiscount(form.price, form.compareAtPrice)}% OFF</span>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm text-luxury-muted">Stock Quantity</label>
                <input name="stock" type="number" min="0" step="1" value={form.stock} onChange={handleChange} required placeholder="10" className="w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold" />
              </div>

              <div>
                <label className="mb-2 block text-sm text-luxury-muted">Product Images</label>
                <button type="button" onClick={() => fileInputRef.current?.click()} className="flex w-full items-center justify-center gap-3 border border-dashed border-luxury-gold/40 bg-luxury-bg p-6 text-sm text-luxury-cream hover:border-luxury-gold"><ImagePlus size={22} className="text-luxury-gold" />Choose Multiple Images</button>
                <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleImageChange} className="hidden" />
                <p className="mt-2 text-xs text-luxury-muted">JPG, PNG or WebP. Maximum 5MB per image.</p>
                {(existingImages.length > 0 || selectedFiles.length > 0) && (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {existingImages.map((url, index) => (
                      <div key={url} className="relative">
                        <img src={url} alt={`Product image ${index + 1}`} className="h-32 w-full border border-luxury-gold/20 object-cover" />
                        <button type="button" onClick={() => removeExistingImage(index)} className="absolute right-1 top-1 bg-red-500 p-2 text-white" aria-label="Remove existing image"><X size={14} /></button>
                        {index === 0 && <span className="absolute bottom-1 left-1 bg-luxury-gold px-2 py-1 text-[10px] text-luxury-bg">Main image</span>}
                      </div>
                    ))}
                    {selectedFiles.map((file, index) => {
                      const imageUrl = URL.createObjectURL(file);
                      return (
                        <div key={`${file.name}-${index}`} className="relative">
                          <img src={imageUrl} alt={file.name} className="h-32 w-full border border-luxury-gold/20 object-cover" />
                          <button type="button" onClick={() => removeSelectedImage(index)} className="absolute right-1 top-1 bg-red-500 p-2 text-white" aria-label="Remove selected image"><X size={14} /></button>
                          <span className="absolute bottom-1 left-1 bg-luxury-surface px-2 py-1 text-[10px] text-luxury-cream">New image</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm text-luxury-muted">Description</label>
                <textarea name="description" value={form.description} onChange={handleChange} rows="4" placeholder="Describe this jewelry piece..." className="w-full resize-none border border-luxury-gold/20 bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold" />
              </div>

              <label className="flex cursor-pointer items-center justify-between border border-luxury-gold/20 bg-luxury-bg p-4">
                <div>
                  <p className="flex items-center gap-2 text-sm text-luxury-cream"><Star size={16} className="text-luxury-gold" />New Arrival</p>
                  <p className="mt-1 text-xs text-luxury-muted">Mark this product as a new arrival.</p>
                </div>
                <input type="checkbox" checked={form.isNewArrival} onChange={(e) => setForm((current) => ({ ...current, isNewArrival: e.target.checked }))} className="h-5 w-5 accent-[#C5A46D]" />
              </label>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm text-luxury-muted"><CalendarDays size={16} className="text-luxury-gold" />Assign to Event (Optional)</label>
                <select name="eventId" value={form.eventId} onChange={handleChange} className="w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold">
                  <option value="">No event</option>
                  {events.map((event) => <option key={event.id} value={event.id}>{event.name}</option>)}
                </select>
                <p className="mt-2 text-xs text-luxury-muted">Only active events that have not expired are listed.</p>
              </div>

              <label className="flex cursor-pointer items-center justify-between border border-luxury-gold/20 bg-luxury-bg p-4">
                <div>
                  <p className="flex items-center gap-2 text-sm text-luxury-cream">{form.isActive ? <Eye size={16} className="text-luxury-gold" /> : <EyeOff size={16} className="text-luxury-muted" />}Product Visibility</p>
                  <p className="mt-1 text-xs text-luxury-muted">{form.isActive ? "Customers can see this product." : "This product is hidden from customers."}</p>
                </div>
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm((current) => ({ ...current, isActive: e.target.checked }))} className="h-5 w-5 accent-[#C5A46D]" />
              </label>

              <div className="flex flex-col-reverse gap-3 border-t border-luxury-gold/10 pt-5 sm:flex-row sm:justify-end">
                <button type="button" onClick={closeForm} disabled={saving} className="border border-luxury-gold/30 px-5 py-3 text-sm hover:border-luxury-gold disabled:opacity-50">Cancel</button>
                <button type="submit" disabled={saving || loadingCollections} className="flex items-center justify-center gap-2 bg-luxury-gold px-6 py-3 text-sm font-semibold text-luxury-bg hover:bg-luxury-goldLight disabled:cursor-not-allowed disabled:opacity-60">
                  {saving && <LoaderCircle size={17} className="animate-spin" />}
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
