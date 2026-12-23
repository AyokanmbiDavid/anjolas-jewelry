
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Search, Pencil, Trash2, X, Image as ImageIcon,
  ImagePlus, Layers, Eye, EyeOff, Save, AlertCircle,
  CheckCircle
} from "lucide-react";
import { useCollections } from "../../context/CollectionContext";

const emptyForm = { name: "", description: "", image: "", active: true };

export default function AdminCollections() {
  const { collections, setCollections } = useCollections();
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (type, message) => setToast({ type, message });

  const filteredCollections = collections.filter((collection) =>
    collection.name.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  };

  const openEdit = (collection) => {
    setEditingId(collection.id);
    setForm({
      name: collection.name || "",
      description: collection.description || "",
      image: collection.image || "",
      active: collection.active !== false,
    });
    setError("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setForm(emptyForm);
    setEditingId(null);
    setError("");
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      showToast("error", "Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image must be smaller than 2MB.");
      showToast("error", "Image must be smaller than 2MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setForm((current) => ({ ...current, image: reader.result }));
      setError("");
      showToast("success", "Collection image selected.");
    };

    reader.onerror = () => {
      setError("Could not read this image. Please try another.");
      showToast("error", "Could not read this image.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleSave = (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter a collection name.");
      showToast("error", "Please enter a collection name.");
      return;
    }

    try {
      if (editingId !== null) {
        setCollections((current) =>
          current.map((item) =>
            item.id === editingId
              ? { ...item, ...form, name: form.name.trim() }
              : item
          )
        );
        showToast("success", "Collection updated successfully.");
      } else {
        const newCollection = {
          id: `${Date.now()}`,
          ...form,
          name: form.name.trim(),
        };

        setCollections((current) => [...current, newCollection]);
        showToast("success", "Collection created successfully.");
      }

      closeModal();
    } catch (error) {
      console.error("Collection save failed:", error);
      showToast("error", "Could not save collection.");
    }
  };

  const deleteCollection = () => {
    if (!deleteTarget) return;

    const collectionName = deleteTarget.name;

    setCollections((current) =>
      current.filter((item) => item.id !== deleteTarget.id)
    );

    setDeleteTarget(null);
    showToast("success", `${collectionName} deleted successfully.`);
  };

  const toggleActive = (collection) => {
    const newStatus = collection.active === false;

    setCollections((current) =>
      current.map((item) =>
        item.id === collection.id
          ? { ...item, active: newStatus }
          : item
      )
    );

    showToast(
      "success",
      newStatus
        ? `${collection.name} is now visible.`
        : `${collection.name} is now hidden.`
    );
  };

  const Toast = () => (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -20, x: 20 }}
          animate={{ opacity: 1, y: 0, x: 0 }}
          exit={{ opacity: 0, y: -20, x: 20 }}
          className={`fixed right-4 top-4 z-[200] flex w-[calc(100%-2rem)] max-w-sm items-center gap-3 border bg-luxury-surface p-4 shadow-xl ${
            toast.type === "success"
              ? "border-green-500/30"
              : "border-red-500/30"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle size={20} className="shrink-0 text-green-500" />
          ) : (
            <AlertCircle size={20} className="shrink-0 text-red-400" />
          )}

          <p className="flex-1 text-sm text-luxury-cream">{toast.message}</p>

          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-luxury-muted hover:text-luxury-cream"
            aria-label="Dismiss notification"
          >
            <X size={17} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div className="min-h-screen bg-luxury-bg p-4 text-luxury-cream sm:p-6 lg:p-8">
      <Toast />

      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs uppercase tracking-[0.3em] text-luxury-gold">
              Store management
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl">Collections</h1>
            <p className="mt-2 text-sm text-luxury-muted">
              Create and manage your store collections.
            </p>
          </div>

          <button
            onClick={openCreate}
            className="flex items-center justify-center gap-2 border border-luxury-gold bg-luxury-gold px-5 py-3 text-sm font-semibold text-luxury-bg transition hover:bg-luxury-goldLight"
          >
            <Plus size={18} />
            Add Collection
          </button>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="border border-luxury-border bg-luxury-surface p-5">
            <Layers className="mb-3 text-luxury-gold" size={21} />
            <p className="text-2xl font-semibold">{collections.length}</p>
            <p className="mt-1 text-xs text-luxury-muted">Total collections</p>
          </div>

          <div className="border border-luxury-border bg-luxury-surface p-5">
            <Eye className="mb-3 text-luxury-gold" size={21} />
            <p className="text-2xl font-semibold">
              {collections.filter((item) => item.active !== false).length}
            </p>
            <p className="mt-1 text-xs text-luxury-muted">Active collections</p>
          </div>

          <div className="col-span-2 border border-luxury-border bg-luxury-surface p-5 sm:col-span-1">
            <EyeOff className="mb-3 text-luxury-gold" size={21} />
            <p className="text-2xl font-semibold">
              {collections.filter((item) => item.active === false).length}
            </p>
            <p className="mt-1 text-xs text-luxury-muted">Hidden collections</p>
          </div>
        </div>

        <div className="mb-6 flex items-center gap-3 border border-luxury-border bg-luxury-surface px-4">
          <Search size={18} className="text-luxury-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search collections..."
            className="w-full bg-transparent py-4 text-sm text-luxury-cream outline-none placeholder:text-luxury-muted"
          />
        </div>

        {filteredCollections.length === 0 ? (
          <div className="border border-luxury-border bg-luxury-surface py-16 text-center">
            <Layers size={35} className="mx-auto mb-4 text-luxury-gold" />
            <p className="font-serif text-xl">No collections found</p>
            <p className="mt-2 text-sm text-luxury-muted">
              Create a collection to get started.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredCollections.map((collection, index) => (
              <motion.div
                key={collection.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="overflow-hidden border border-luxury-border bg-luxury-surface"
              >
                <div className="relative aspect-[16/9] bg-luxury-card">
                  {collection.image ? (
                    <img
                      src={collection.image}
                      alt={collection.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-luxury-muted">
                      <ImageIcon size={30} />
                      <span className="mt-2 text-xs">No cover image</span>
                    </div>
                  )}

                  <span
                    className={`absolute left-3 top-3 border px-3 py-1 text-[10px] uppercase tracking-wider ${
                      collection.active !== false
                        ? "border-luxury-gold bg-luxury-bg text-luxury-gold"
                        : "border-white/20 bg-luxury-bg text-luxury-muted"
                    }`}
                  >
                    {collection.active !== false ? "Active" : "Hidden"}
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="font-serif text-xl">{collection.name}</h3>
                  <p className="mt-2 min-h-10 text-sm text-luxury-muted">
                    {collection.description || "No description added."}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-luxury-border pt-4">
                    <button
                      onClick={() => openEdit(collection)}
                      className="flex flex-1 items-center justify-center gap-2 border border-luxury-border px-3 py-2 text-xs transition hover:border-luxury-gold hover:text-luxury-gold"
                    >
                      <Pencil size={14} /> Edit
                    </button>

                    <button
                      onClick={() => toggleActive(collection)}
                      className="flex items-center justify-center gap-2 border border-luxury-border px-3 py-2 text-xs transition hover:border-luxury-gold hover:text-luxury-gold"
                    >
                      {collection.active !== false ? (
                        <EyeOff size={14} />
                      ) : (
                        <Eye size={14} />
                      )}
                      {collection.active !== false ? "Hide" : "Show"}
                    </button>

                    <button
                      onClick={() => setDeleteTarget(collection)}
                      className="flex items-center justify-center border border-red-900/50 px-3 py-2 text-red-400 transition hover:bg-red-950"
                      aria-label={`Delete ${collection.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4"
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              onClick={(event) => event.stopPropagation()}
              className="my-auto w-full max-w-lg border border-luxury-border bg-luxury-surface"
            >
              <div className="flex items-center justify-between border-b border-luxury-border p-5">
                <h2 className="font-serif text-2xl">
                  {editingId !== null ? "Edit Collection" : "New Collection"}
                </h2>
                <button
                  onClick={closeModal}
                  className="text-luxury-muted transition hover:text-luxury-cream"
                  aria-label="Close"
                >
                  <X size={21} />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-5 p-5">
                <div>
                  <label className="mb-2 block text-xs uppercase tracking-wider text-luxury-muted">
                    Collection name
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    placeholder="e.g. Luxury Necklaces"
                    className="w-full border border-luxury-border bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs uppercase tracking-wider text-luxury-muted">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(event) => setForm({ ...form, description: event.target.value })}
                    placeholder="Describe this collection..."
                    className="w-full resize-none border border-luxury-border bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs uppercase tracking-wider text-luxury-muted">
                    Collection Cover Image
                  </label>
                  <label className="flex cursor-pointer items-center justify-center gap-3 border border-dashed border-luxury-gold/40 bg-luxury-bg p-6 text-sm text-luxury-cream transition hover:border-luxury-gold">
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

                  {form.image && (
                    <div className="mt-4">
                      <p className="mb-2 text-xs text-luxury-muted">Image Preview</p>
                      <div className="relative inline-block">
                        <img
                          src={form.image}
                          alt="Collection preview"
                          className="h-40 w-40 border border-luxury-border object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setForm((current) => ({ ...current, image: "" }))}
                          className="absolute right-2 top-2 bg-red-500 p-2 text-white"
                          aria-label="Remove image"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {error && (
                  <div className="flex items-center gap-2 border border-red-500/30 bg-red-950/30 p-3 text-sm text-red-300">
                    <AlertCircle size={17} />
                    {error}
                  </div>
                )}

                <label className="flex items-center gap-3 text-sm text-luxury-muted">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(event) => setForm({ ...form, active: event.target.checked })}
                    className="accent-[#C5A46D]"
                  />
                  Show this collection on the storefront
                </label>

                <div className="flex gap-3 border-t border-luxury-border pt-5">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 border border-luxury-border px-4 py-3 text-sm hover:border-luxury-gold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex flex-1 items-center justify-center gap-2 bg-luxury-gold px-4 py-3 text-sm font-semibold text-luxury-bg hover:bg-luxury-goldLight"
                  >
                    <Save size={16} />
                    {editingId !== null ? "Save Changes" : "Create Collection"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] flex items-center justify-center bg-black/80 p-4"
            onClick={() => setDeleteTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md border border-luxury-border bg-luxury-surface p-6"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center border border-red-500/30 bg-red-950/30 text-red-400">
                <Trash2 size={22} />
              </div>

              <h2 className="font-serif text-2xl text-luxury-cream">
                Delete Collection?
              </h2>
              <p className="mt-3 text-sm leading-6 text-luxury-muted">
                Are you sure you want to delete{" "}
                <span className="text-luxury-cream">{deleteTarget.name}</span>?
                This action cannot be undone.
              </p>

              <div className="mt-7 flex gap-3">
                <button
                  onClick={() => setDeleteTarget(null)}
                  className="flex-1 border border-luxury-border px-4 py-3 text-sm text-luxury-cream hover:border-luxury-gold"
                >
                  Cancel
                </button>
                <button
                  onClick={deleteCollection}
                  className="flex-1 bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
