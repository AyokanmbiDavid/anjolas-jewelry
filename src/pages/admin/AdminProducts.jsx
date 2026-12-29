
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus, Search, Edit, Trash2, X, Package, ImagePlus,
  CheckCircle, AlertCircle, Tag, Star, CalendarDays,
  LoaderCircle, Eye, EyeOff, Boxes, ChevronDown,
  ChevronLeft, ChevronRight
} from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import { useCollections } from "../../context/CollectionContext";
import {
  createProduct,
  updateProduct,
  deleteProduct as removeProduct,
  getEvents,
  uploadProductImages,
  deleteProductImages
} from "../../services/productService";

const MAX_IMAGE_SIZE = 7 * 1024 * 1024;
const VALID_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const emptyProduct = {
  name: "",
  collectionId: "",
  price: "",
  compareAtPrice: "",
  description: "",
  stock: "",
  isNewArrival: false,
  isActive: true,
  eventId: ""
};

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);

const getDiscount = (price, compareAtPrice) => {
  const current = Number(price);
  const original = Number(compareAtPrice);

  if (!original || original <= current) return 0;

  return Math.round(((original - current) / original) * 100);
};

const validateImageFile = async (file) => {
  if (!VALID_IMAGE_TYPES.includes(file.type)) {
    throw new Error("Unsupported format. Select JPG, PNG or WebP.");
  }

  if (!file.size || file.size > MAX_IMAGE_SIZE) {
    throw new Error("Image must be valid and no larger than 7MB.");
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    await new Promise((resolve, reject) => {
      const image = new Image();

      image.onload = () => {
        if (image.naturalWidth > 0 && image.naturalHeight > 0) {
          resolve();
        } else {
          reject(new Error("Image cannot be read or displayed."));
        }
      };

      image.onerror = () => {
        reject(new Error("Image is damaged or unreadable."));
      };

      image.src = objectUrl;
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
};

export default function AdminProducts() {
  const {
    products,
    loadingProducts,
    productError,
    refreshProducts
  } = useProducts();

  const {
    collections,
    loading: loadingCollections
  } = useCollections();

  const [search, setSearch] = useState("");
  const [collectionFilter, setCollectionFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewProduct, setViewProduct] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [events, setEvents] = useState([]);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState(null);
  const [activeImage, setActiveImage] = useState(0);

  const toastTimer = useRef(null);
  const fileInputRef = useRef(null);

  const imagePreviews = useMemo(
    () => selectedFiles.map((file) => ({
      file,
      url: URL.createObjectURL(file)
    })),
    [selectedFiles]
  );

  useEffect(() => {
    return () => {
      imagePreviews.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [imagePreviews]);

  const showToast = (message, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ message, type });

    toastTimer.current = setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  useEffect(() => {
    return () => clearTimeout(toastTimer.current);
  }, []);

  useEffect(() => {
    let mounted = true;

    getEvents()
      .then((data) => {
        if (mounted) setEvents(data || []);
      })
      .catch((error) => {
        console.error("Could not load events:", error);
        if (mounted) showToast("Could not load events.", "error");
      });

    return () => {
      mounted = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();

    return products.filter((product) => {
      const collection = collections.find(
        (item) => item.id === product.collectionId
      );

      const matchesSearch =
        !term ||
        product.name?.toLowerCase().includes(term) ||
        product.category?.toLowerCase().includes(term) ||
        collection?.name?.toLowerCase().includes(term);

      const matchesCollection =
        collectionFilter === "all" ||
        product.collectionId === collectionFilter;

      return matchesSearch && matchesCollection;
    });
  }, [products, collections, search, collectionFilter]);

  const inStock = products.filter(
    (product) => Number(product.stock) > 0
  ).length;

  const discountedProducts = products.filter(
    (product) => Number(product.compareAtPrice) > Number(product.price)
  ).length;

  const getCollectionName = (product) =>
    collections.find(
      (item) => item.id === product.collectionId
    )?.name || product.category || "Unassigned";

  const getProductImages = (product) =>
    product?.images?.length
      ? product.images
      : product?.image
        ? [product.image]
        : [];

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyProduct);
    setSelectedFiles([]);
    setExistingImages([]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const openAddForm = () => {
    setViewProduct(null);
    setEditingId(null);

    setForm({
      ...emptyProduct,
      collectionId:
        collections.find((item) => item.active !== false)?.id || ""
    });

    setSelectedFiles([]);
    setExistingImages([]);
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setViewProduct(null);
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
      eventId: product.eventId || ""
    });

    setExistingImages(getProductImages(product));
    setSelectedFiles([]);
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;
    resetForm();
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value
    }));
  };

  const handleImageChange = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";

    if (!files.length) return;

    const validFiles = [];
    const rejectedFiles = [];

    for (const file of files) {
      try {
        await validateImageFile(file);
        validFiles.push(file);
      } catch (error) {
        rejectedFiles.push({
          name: file.name,
          reason: error.message
        });
      }
    }

    if (validFiles.length) {
      setSelectedFiles((current) => [...current, ...validFiles]);
    }

    if (rejectedFiles.length) {
      console.warn("Rejected product images:", rejectedFiles);

      showToast(
        `${rejectedFiles.length} image(s) rejected. Damaged, unsupported or oversized files were removed. Please select them again.`,
        "error"
      );
    } else if (validFiles.length) {
      showToast(`${validFiles.length} image(s) verified and selected.`);
    }
  };

  const removeExistingImage = (index) => {
    setExistingImages((current) =>
      current.filter((_, i) => i !== index)
    );

    showToast("Image removed from product.");
  };

  const removeSelectedImage = (index) => {
    setSelectedFiles((current) =>
      current.filter((_, i) => i !== index)
    );

    showToast("Selected image removed.");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const price = Number(form.price);
    const compareAtPrice =
      form.compareAtPrice === "" ? null : Number(form.compareAtPrice);
    const stock = Number(form.stock);

    const selectedCollection = collections.find(
      (item) => item.id === form.collectionId
    );

    if (!form.name.trim()) {
      return showToast("Enter a product name.", "error");
    }

    if (!selectedCollection) {
      return showToast("Please select a collection.", "error");
    }

    if (!Number.isFinite(price) || price <= 0) {
      return showToast("Enter a valid selling price.", "error");
    }

    if (
      compareAtPrice !== null &&
      (!Number.isFinite(compareAtPrice) || compareAtPrice <= price)
    ) {
      return showToast(
        "Compare at price must be higher than selling price.",
        "error"
      );
    }

    if (
      form.stock === "" ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      return showToast("Enter a valid stock quantity.", "error");
    }

    if (!existingImages.length && !selectedFiles.length) {
      return showToast("Please add at least one product image.", "error");
    }

    setSaving(true);
    let uploadedImages = [];

    try {
      if (selectedFiles.length) {
        showToast("Uploading verified product images...");

        uploadedImages = await uploadProductImages(selectedFiles);

        if (uploadedImages.length !== selectedFiles.length) {
          throw new Error(
            "Not all images were uploaded. Please select your images again."
          );
        }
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
        images: [...existingImages, ...uploadedImages]
      };

      if (editingId) {
        await updateProduct(editingId, productData);
      } else {
        await createProduct(productData);
      }

      await refreshProducts();

      showToast(
        editingId
          ? "Product updated successfully."
          : "Product added successfully."
      );

      resetForm();
    } catch (error) {
      console.error("Product save error:", error);

      if (uploadedImages.length) {
        try {
          await deleteProductImages(uploadedImages);
        } catch (cleanupError) {
          console.error("Uploaded image cleanup error:", cleanupError);
        }
      }

      if (selectedFiles.length) {
        setSelectedFiles([]);

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }

      showToast(
        `${error.message || "Could not save product."} Please select your images again if the upload failed.`,
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;

    const product = confirmDelete;

    setDeletingId(product.id);

    try {
      await removeProduct(product.id);
      await refreshProducts();

      setConfirmDelete(null);
      setViewProduct(null);

      showToast("Product deleted successfully.");
    } catch (error) {
      console.error("Product delete error:", error);
      showToast(error.message || "Could not delete product.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const inputClass =
    "w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm text-luxury-cream outline-none focus:border-luxury-gold";

  const stats = [
    { label: "Total Products", value: products.length, icon: Package },
    { label: "In Stock", value: inStock, icon: Boxes },
    { label: "Out of Stock", value: products.length - inStock, icon: AlertCircle },
    { label: "Discounted", value: discountedProducts, icon: Tag }
  ];

  const viewingImages = getProductImages(viewProduct);

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12 text-luxury-cream">

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            role="status"
            className={`fixed right-4 top-5 z-[120] flex max-w-[calc(100%-2rem)] items-center gap-3 border px-5 py-4 shadow-xl ${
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

            <p className="flex-1 text-sm">{toast.message}</p>

            <button
              type="button"
              onClick={() => {
                clearTimeout(toastTimer.current);
                setToast(null);
              }}
              aria-label="Close notification"
              className="text-luxury-muted hover:text-white"
            >
              <X size={17} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 border-b border-luxury-gold/15 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs uppercase tracking-[3px] text-luxury-gold">
            Store Management
          </p>

          <h1 className="mt-2 font-serif text-3xl sm:text-4xl">
            Products
          </h1>

          <p className="mt-2 text-sm text-luxury-muted">
            Manage your products, prices, images and stock.
          </p>
        </div>

        <button
          onClick={openAddForm}
          disabled={
            loadingCollections ||
            !collections.some((item) => item.active !== false)
          }
          className="flex items-center justify-center gap-2 bg-luxury-gold px-5 py-3 text-sm font-semibold text-luxury-bg transition hover:bg-luxury-goldLight disabled:opacity-50"
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-2 gap-px border border-luxury-gold/15 bg-luxury-gold/15 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-luxury-surface p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-luxury-muted">{label}</p>
              <Icon size={16} className="text-luxury-gold" />
            </div>

            <p className="mt-2 font-display text-2xl">{value}</p>
          </div>
        ))}
      </div>

      {/* Inventory and filters */}
      <section className="border border-luxury-gold/15 bg-luxury-surface">
        <div className="space-y-4 border-b border-luxury-gold/15 p-4">
          <div>
            <h2 className="font-serif text-xl">Product Inventory</h2>
            <p className="mt-1 text-xs text-luxury-muted">
              {filteredProducts.length} product(s) displayed
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-muted"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products..."
                className="w-full border border-luxury-gold/20 bg-luxury-bg py-3 pl-10 pr-4 text-sm outline-none focus:border-luxury-gold"
              />
            </div>

            <div className="relative">
              <Boxes
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-luxury-gold"
              />

              <select
                value={collectionFilter}
                onChange={(event) => setCollectionFilter(event.target.value)}
                className="w-full appearance-none border border-luxury-gold/20 bg-luxury-bg py-3 pl-10 pr-10 text-sm text-luxury-cream outline-none focus:border-luxury-gold"
              >
                <option value="all">All Collections</option>

                {collections.map((collection) => (
                  <option key={collection.id} value={collection.id}>
                    {collection.name}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-luxury-muted"
              />
            </div>
          </div>
        </div>

        {loadingProducts ? (
          <div className="flex items-center justify-center gap-3 py-16 text-sm text-luxury-muted">
            <LoaderCircle size={20} className="animate-spin text-luxury-gold" />
            Loading products...
          </div>
        ) : productError ? (
          <div className="py-12 text-center">
            <p className="text-sm text-red-400">{productError}</p>

            <button
              onClick={refreshProducts}
              className="mt-4 border border-luxury-gold/30 px-5 py-2 text-sm hover:border-luxury-gold"
            >
              Try Again
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 text-center">
            <Package size={34} className="mx-auto text-luxury-gold/50" />

            <p className="mt-3 text-sm">No products found.</p>

            <p className="mt-1 text-xs text-luxury-muted">
              Try another search or collection.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 sm:gap-4 sm:p-4 lg:grid-cols-4 xl:grid-cols-5">
            {filteredProducts.map((product) => {
              const discount = getDiscount(
                product.price,
                product.compareAtPrice
              );

              return (
                <motion.div
                  layout
                  key={product.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="group min-w-0 overflow-hidden border border-luxury-gold/15 bg-luxury-bg transition hover:border-luxury-gold/50"
                >
                  <div className="relative aspect-square overflow-hidden bg-luxury-card">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Package size={30} className="text-luxury-muted" />
                      </div>
                    )}

                    {discount > 0 && (
                      <span className="absolute left-2 top-2 bg-luxury-gold px-2 py-1 text-[9px] font-semibold text-luxury-bg">
                        {discount}% OFF
                      </span>
                    )}

                    {product.isNewArrival && (
                      <span className="absolute right-2 top-2 bg-luxury-surface px-2 py-1 text-[9px] text-luxury-gold">
                        NEW
                      </span>
                    )}

                    {!product.isActive && (
                      <span className="absolute bottom-2 left-2 bg-black/80 px-2 py-1 text-[9px] text-red-300">
                        HIDDEN
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 p-3">
                    <p className="truncate text-[10px] uppercase tracking-wider text-luxury-gold">
                      {getCollectionName(product)}
                    </p>

                    <h3 className="truncate text-sm font-medium text-luxury-cream">
                      {product.name}
                    </h3>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold">
                        {formatPrice(product.price)}
                      </span>

                      {discount > 0 && (
                        <span className="text-[10px] text-luxury-muted line-through">
                          {formatPrice(product.compareAtPrice)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-1 text-[10px]">
                      <span
                        className={
                          Number(product.stock) > 0
                            ? "text-green-400"
                            : "text-red-400"
                        }
                      >
                        {Number(product.stock) > 0
                          ? `${product.stock} in stock`
                          : "Out of stock"}
                      </span>

                      <span className="text-luxury-muted">
                        {product.isActive ? "Active" : "Hidden"}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setViewProduct(product);
                        setActiveImage(0);
                      }}
                      className="flex w-full items-center justify-center gap-2 border border-luxury-gold/30 py-2 text-xs text-luxury-gold transition hover:border-luxury-gold hover:bg-luxury-gold/5"
                    >
                      <Eye size={14} />
                      View Product
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* Product details popup */}
      <AnimatePresence>
        {viewProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/85 p-3 sm:p-5"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setViewProduct(null);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="my-auto max-h-[94dvh] w-full max-w-3xl overflow-y-auto border border-luxury-gold/25 bg-luxury-surface"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-luxury-gold/15 bg-luxury-surface px-5 py-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[3px] text-luxury-gold">
                    Product Information
                  </p>

                  <h2 className="mt-1 font-serif text-xl">
                    Product Details
                  </h2>
                </div>

                <button
                  onClick={() => setViewProduct(null)}
                  className="p-2 text-luxury-muted hover:text-white"
                  aria-label="Close product details"
                >
                  <X size={21} />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2">
                {/* Images */}
                <div>
                  <div className="relative aspect-square overflow-hidden border border-luxury-gold/15 bg-luxury-bg">
                    {viewingImages.length > 0 ? (
                      <img
                        src={viewingImages[
                          Math.min(activeImage, viewingImages.length - 1)
                        ]}
                        alt={viewProduct.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Package size={45} className="text-luxury-muted" />
                      </div>
                    )}

                    {viewingImages.length > 1 && (
                      <>
                        <button
                          onClick={() =>
                            setActiveImage((current) =>
                              current === 0
                                ? viewingImages.length - 1
                                : current - 1
                            )
                          }
                          className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/70 p-2 text-white"
                          aria-label="Previous image"
                        >
                          <ChevronLeft size={18} />
                        </button>

                        <button
                          onClick={() =>
                            setActiveImage((current) =>
                              (current + 1) % viewingImages.length
                            )
                          }
                          className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/70 p-2 text-white"
                          aria-label="Next image"
                        >
                          <ChevronRight size={18} />
                        </button>
                      </>
                    )}
                  </div>

                  {viewingImages.length > 1 && (
                    <div className="mt-2 grid grid-cols-5 gap-2">
                      {viewingImages.slice(0, 5).map((url, index) => (
                        <button
                          key={`${url}-${index}`}
                          onClick={() => setActiveImage(index)}
                          className={`aspect-square overflow-hidden border ${
                            activeImage === index
                              ? "border-luxury-gold"
                              : "border-luxury-gold/15"
                          }`}
                        >
                          <img
                            src={url}
                            alt={`Product image ${index + 1}`}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  <p className="mt-2 text-center text-[10px] text-luxury-muted">
                    {viewingImages.length} image(s)
                  </p>
                </div>

                {/* Details */}
                <div className="space-y-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-luxury-gold">
                      {getCollectionName(viewProduct)}
                    </p>

                    <h3 className="mt-2 font-serif text-2xl">
                      {viewProduct.name}
                    </h3>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {viewProduct.isNewArrival && (
                        <span className="flex items-center gap-1 border border-luxury-gold/30 px-2 py-1 text-[10px] text-luxury-gold">
                          <Star size={11} />
                          New Arrival
                        </span>
                      )}

                      <span
                        className={`border px-2 py-1 text-[10px] ${
                          viewProduct.isActive
                            ? "border-green-400/20 text-green-400"
                            : "border-red-400/20 text-red-400"
                        }`}
                      >
                        {viewProduct.isActive ? "Active" : "Hidden"}
                      </span>
                    </div>
                  </div>

                  <div className="border-y border-luxury-gold/15 py-4">
                    <p className="text-xs text-luxury-muted">
                      Selling Price
                    </p>

                    <p className="mt-1 text-xl font-semibold">
                      {formatPrice(viewProduct.price)}
                    </p>

                    {getDiscount(
                      viewProduct.price,
                      viewProduct.compareAtPrice
                    ) > 0 && (
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-sm text-luxury-muted line-through">
                          {formatPrice(viewProduct.compareAtPrice)}
                        </span>

                        <span className="bg-luxury-gold px-2 py-1 text-[10px] font-semibold text-luxury-bg">
                          {getDiscount(
                            viewProduct.price,
                            viewProduct.compareAtPrice
                          )}% OFF
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="border border-luxury-gold/15 bg-luxury-bg p-3">
                      <p className="text-[10px] text-luxury-muted">
                        Stock Quantity
                      </p>

                      <p className="mt-1 text-lg">
                        {viewProduct.stock}
                      </p>
                    </div>

                    <div className="border border-luxury-gold/15 bg-luxury-bg p-3">
                      <p className="text-[10px] text-luxury-muted">
                        Discount
                      </p>

                      <p className="mt-1 text-lg">
                        {getDiscount(
                          viewProduct.price,
                          viewProduct.compareAtPrice
                        )}%
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-luxury-gold">
                      Description
                    </p>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-luxury-muted">
                      {viewProduct.description || "No description provided."}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-luxury-gold">
                      Assigned Event
                    </p>

                    <p className="mt-1 text-sm text-luxury-muted">
                      {events.find(
                        (event) => event.id === viewProduct.eventId
                      )?.name || "No event assigned"}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-luxury-gold/15 pt-4 sm:flex-row">
                    <button
                      onClick={() => openEditForm(viewProduct)}
                      className="flex flex-1 items-center justify-center gap-2 bg-luxury-gold px-4 py-3 text-sm font-semibold text-luxury-bg transition hover:bg-luxury-goldLight"
                    >
                      <Edit size={16} />
                      Edit Product
                    </button>

                    <button
                      onClick={() => {
                        setConfirmDelete(viewProduct);
                      }}
                      className="flex items-center justify-center gap-2 border border-red-400/30 px-4 py-3 text-sm text-red-400 transition hover:bg-red-400/10"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add / Edit form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/85 p-3 sm:p-4"
            onClick={(event) =>
              event.target === event.currentTarget && closeForm()
            }
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="my-auto max-h-[95dvh] w-full max-w-2xl overflow-y-auto border border-luxury-gold/25 bg-luxury-surface p-5 sm:p-8"
            >
              <div className="mb-6 flex items-center justify-between border-b border-luxury-gold/15 pb-5">
                <div>
                  <p className="text-xs uppercase tracking-[3px] text-luxury-gold">
                    Product Management
                  </p>

                  <h2 className="mt-2 font-serif text-2xl">
                    {editingId ? "Edit Product" : "Add New Product"}
                  </h2>
                </div>

                <button
                  onClick={closeForm}
                  disabled={saving}
                  className="p-2 text-luxury-muted hover:text-white"
                  aria-label="Close form"
                >
                  <X size={22} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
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
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-luxury-muted">
                      Collection
                    </label>

                    <select
                      name="collectionId"
                      value={form.collectionId}
                      onChange={handleChange}
                      required
                      className={inputClass}
                    >
                      <option value="">Select a collection</option>

                      {collections
                        .filter(
                          (item) =>
                            item.active !== false ||
                            item.id === form.collectionId
                        )
                        .map((collection) => (
                          <option key={collection.id} value={collection.id}>
                            {collection.name}
                            {collection.active === false ? " (Hidden)" : ""}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-luxury-muted">
                      Selling Price (₦)
                    </label>

                    <input
                      name="price"
                      type="number"
                      min="1"
                      step="0.01"
                      value={form.price}
                      onChange={handleChange}
                      required
                      placeholder="45000"
                      className={inputClass}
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
                      step="0.01"
                      value={form.compareAtPrice}
                      onChange={handleChange}
                      placeholder="60000"
                      className={inputClass}
                    />
                  </div>
                </div>

                {Number(form.price) > 0 &&
                  Number(form.compareAtPrice) > Number(form.price) && (
                    <div className="flex items-center justify-between border border-luxury-gold/20 bg-luxury-bg p-4">
                      <div>
                        <p className="text-xs text-luxury-muted">
                          Discount Preview
                        </p>

                        <p className="mt-1 text-sm">
                          {formatPrice(form.price)}
                          <span className="ml-2 text-luxury-muted line-through">
                            {formatPrice(form.compareAtPrice)}
                          </span>
                        </p>
                      </div>

                      <span className="bg-luxury-gold px-3 py-2 text-xs font-semibold text-luxury-bg">
                        {getDiscount(form.price, form.compareAtPrice)}% OFF
                      </span>
                    </div>
                  )}

                <div>
                  <label className="mb-2 block text-sm text-luxury-muted">
                    Stock Quantity
                  </label>

                  <input
                    name="stock"
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={handleChange}
                    required
                    placeholder="10"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-luxury-muted">
                    Product Images
                  </label>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={saving}
                    className="flex min-h-32 w-full flex-col items-center justify-center gap-3 border border-dashed border-luxury-gold/40 bg-luxury-bg p-6 text-sm transition hover:border-luxury-gold disabled:opacity-50"
                  >
                    <ImagePlus size={28} className="text-luxury-gold" />
                    <span>Choose Multiple Images</span>
                    <span className="text-xs text-luxury-muted">
                      JPG, PNG or WebP · Maximum 7MB each
                    </span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handleImageChange}
                    className="hidden"
                  />

                  <p className="mt-3 text-xs text-luxury-muted">
                    {existingImages.length + selectedFiles.length} image(s) selected
                  </p>

                  {(existingImages.length > 0 || selectedFiles.length > 0) && (
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {existingImages.map((url, index) => (
                        <div
                          key={`${url}-${index}`}
                          className="relative overflow-hidden border border-luxury-gold/20"
                        >
                          <img
                            src={url}
                            alt={`Product image ${index + 1}`}
                            className="h-36 w-full object-cover"
                          />

                          <button
                            type="button"
                            onClick={() => removeExistingImage(index)}
                            disabled={saving}
                            className="absolute right-2 top-2 bg-red-500 p-2 text-white"
                            aria-label="Remove existing image"
                          >
                            <X size={15} />
                          </button>

                          {index === 0 && (
                            <span className="absolute bottom-2 left-2 bg-luxury-gold px-2 py-1 text-[10px] text-luxury-bg">
                              Main image
                            </span>
                          )}
                        </div>
                      ))}

                      {imagePreviews.map(({ file, url }, index) => (
                        <div
                          key={`${file.name}-${file.lastModified}-${index}`}
                          className="relative overflow-hidden border border-luxury-gold/30"
                        >
                          <img
                            src={url}
                            alt={file.name}
                            className="h-36 w-full object-cover"
                          />

                          <button
                            type="button"
                            onClick={() => removeSelectedImage(index)}
                            disabled={saving}
                            className="absolute right-2 top-2 bg-red-500 p-2 text-white"
                            aria-label="Remove selected image"
                          >
                            <X size={15} />
                          </button>

                          <span className="absolute bottom-2 left-2 bg-luxury-surface px-2 py-1 text-[10px] text-luxury-gold">
                            Verified
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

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
                    className={`${inputClass} resize-none`}
                  />
                </div>

                <label className="flex cursor-pointer items-center justify-between border border-luxury-gold/15 bg-luxury-bg p-4">
                  <div>
                    <p className="flex items-center gap-2 text-sm">
                      <Star size={16} className="text-luxury-gold" />
                      New Arrival
                    </p>

                    <p className="mt-1 text-xs text-luxury-muted">
                      Mark this product as a new arrival.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={form.isNewArrival}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        isNewArrival: event.target.checked
                      }))
                    }
                    className="h-5 w-5 accent-[#C5A46D]"
                  />
                </label>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm text-luxury-muted">
                    <CalendarDays size={16} className="text-luxury-gold" />
                    Assign to Event (Optional)
                  </label>

                  <select
                    name="eventId"
                    value={form.eventId}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">No event</option>

                    {events.map((event) => (
                      <option key={event.id} value={event.id}>
                        {event.name}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex cursor-pointer items-center justify-between border border-luxury-gold/15 bg-luxury-bg p-4">
                  <div>
                    <p className="flex items-center gap-2 text-sm">
                      {form.isActive ? (
                        <Eye size={16} className="text-luxury-gold" />
                      ) : (
                        <EyeOff size={16} className="text-luxury-muted" />
                      )}
                      Product Visibility
                    </p>

                    <p className="mt-1 text-xs text-luxury-muted">
                      {form.isActive
                        ? "Customers can see this product."
                        : "This product is hidden from customers."}
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        isActive: event.target.checked
                      }))
                    }
                    className="h-5 w-5 accent-[#C5A46D]"
                  />
                </label>

                <div className="flex flex-col-reverse gap-3 border-t border-luxury-gold/10 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeForm}
                    disabled={saving}
                    className="border border-luxury-gold/30 px-5 py-3 text-sm hover:border-luxury-gold disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving || loadingCollections}
                    className="flex items-center justify-center gap-2 bg-luxury-gold px-6 py-3 text-sm font-semibold text-luxury-bg hover:bg-luxury-goldLight disabled:opacity-60"
                  >
                    {saving && (
                      <LoaderCircle size={17} className="animate-spin" />
                    )}

                    {saving
                      ? "Saving..."
                      : editingId
                        ? "Save Changes"
                        : "Add Product"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete confirmation */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
            onClick={(event) => {
              if (event.target === event.currentTarget && !deletingId) {
                setConfirmDelete(null);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="w-full max-w-md border border-luxury-gold/25 bg-luxury-surface p-6"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-11 w-11 items-center justify-center border border-red-400/20 bg-red-400/10 text-red-400">
                  <Trash2 size={20} />
                </div>

                <button
                  onClick={() => setConfirmDelete(null)}
                  disabled={Boolean(deletingId)}
                  aria-label="Close confirmation"
                  className="text-luxury-muted hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <h3 className="mt-5 font-serif text-xl">
                Delete Product?
              </h3>

              <p className="mt-2 text-sm leading-6 text-luxury-muted">
                Are you sure you want to delete{" "}
                <span className="text-luxury-cream">
                  {confirmDelete.name}
                </span>
                ? This action cannot be undone.
              </p>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setConfirmDelete(null)}
                  disabled={Boolean(deletingId)}
                  className="flex-1 border border-luxury-gold/25 px-4 py-3 text-sm hover:border-luxury-gold disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  onClick={handleDelete}
                  disabled={Boolean(deletingId)}
                  className="flex flex-1 items-center justify-center gap-2 bg-red-500 px-4 py-3 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-60"
                >
                  {deletingId ? (
                    <>
                      <LoaderCircle size={16} className="animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={15} />
                      Delete Product
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
