
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus, Edit, Trash2, X, CalendarDays, ImagePlus,
  CheckCircle, AlertCircle, LoaderCircle, Package,
  Eye, Search, ArrowUpDown, Clock, Filter,
} from "lucide-react";
import { supabase } from "../../services/supabaseClient";
import {
  getEvents, createEvent, updateEvent, deleteEvent,
  uploadEventImage,
} from "../../services/eventService";

const emptyForm = {
  name: "",
  description: "",
  startsAt: "",
  endsAt: "",
  imageUrl: "",
};

const toLocalDateTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

const getStatus = (event) => {
  const now = Date.now();
  if (new Date(event.endsAt).getTime() <= now) return "Expired";
  if (new Date(event.startsAt).getTime() > now) return "Upcoming";
  return "Active";
};

const formatDate = (value) => {
  if (!value) return "Not set";

  return new Date(value).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  });
};

const statusStyles = {
  Active: "border-green-400/30 bg-green-400/5 text-green-400",
  Upcoming: "border-blue-400/30 bg-blue-400/5 text-blue-400",
  Expired: "border-red-400/30 bg-red-400/5 text-red-400",
};

const validateImage = (file) =>
  new Promise((resolve) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      resolve(false);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      resolve(false);
      return;
    }

    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image.naturalWidth > 0 && image.naturalHeight > 0);
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(false);
    };

    image.src = url;
  });

export default function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [productCounts, setProductCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const showToast = (message, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  };

  const loadEvents = async () => {
    setLoading(true);

    try {
      const [eventData, productResult] = await Promise.all([
        getEvents(),
        supabase.from("products").select("event_id").not("event_id", "is", null),
      ]);

      if (productResult.error) throw productResult.error;

      const counts = {};

      (productResult.data || []).forEach(({ event_id }) => {
        counts[event_id] = (counts[event_id] || 0) + 1;
      });

      setEvents(eventData);
      setProductCounts(counts);
    } catch (error) {
      console.error(error);
      showToast(error.message || "Could not load events.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();

    return () => {
      clearTimeout(toastTimer.current);
    };
  }, []);

  const filteredEvents = useMemo(() => {
    let result = [...events];

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter((event) =>
        event.name?.toLowerCase().includes(query) ||
        event.description?.toLowerCase().includes(query)
      );
    }

    if (statusFilter !== "All") {
      result = result.filter((event) => getStatus(event) === statusFilter);
    }

    result.sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.startsAt) - new Date(b.startsAt);
      }

      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }

      if (sortBy === "start-date") {
        return new Date(a.startsAt) - new Date(b.startsAt);
      }

      return new Date(b.startsAt) - new Date(a.startsAt);
    });

    return result;
  }, [events, search, statusFilter, sortBy]);

  const activeCount = events.filter((e) => getStatus(e) === "Active").length;
  const upcomingCount = events.filter((e) => getStatus(e) === "Upcoming").length;
  const expiredCount = events.filter((e) => getStatus(e) === "Expired").length;

  const openAddForm = () => {
    setSelectedEvent(null);
    setEditingId(null);
    setForm(emptyForm);
    setImageFile(null);
    setPreview("");
    setShowForm(true);
  };

  const openEditForm = (event) => {
    setSelectedEvent(null);
    setEditingId(event.id);

    setForm({
      name: event.name || "",
      description: event.description || "",
      startsAt: toLocalDateTime(event.startsAt),
      endsAt: toLocalDateTime(event.endsAt),
      imageUrl: event.imageUrl || "",
    });

    setImageFile(null);
    setPreview(event.imageUrl || "");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setImageFile(null);
    setPreview("");
  };

  const handleImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    const valid = await validateImage(file);

    if (!valid) {
      showToast(
        "Image rejected. Use a valid JPG, PNG or WebP image under 5MB. Select it again if needed.",
        "error"
      );
      return;
    }

    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setForm((prev) => ({ ...prev, imageUrl: "" }));
    showToast("Event banner selected.");
  };

  const removeImage = () => {
    setImageFile(null);
    setPreview("");
    setForm((prev) => ({ ...prev, imageUrl: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.startsAt || !form.endsAt) {
      showToast("Complete the event name and dates.", "error");
      return;
    }

    const start = new Date(form.startsAt);
    const end = new Date(form.endsAt);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      showToast("The end date must be after the start date.", "error");
      return;
    }

    setSaving(true);

    try {
      let imageUrl = form.imageUrl;

      if (imageFile) {
        imageUrl = await uploadEventImage(imageFile);
      }

      const eventData = {
        ...form,
        name: form.name.trim(),
        imageUrl,
        startsAt: start.toISOString(),
        endsAt: end.toISOString(),
      };

      if (editingId) {
        await updateEvent(editingId, eventData);
        showToast("Event updated successfully.");
      } else {
        await createEvent(eventData);
        showToast("Event created successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      setImageFile(null);
      setPreview("");

      await loadEvents();
    } catch (error) {
      console.error(error);
      showToast(error.message || "Could not save event.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    const event = deleteTarget;
    setDeletingId(event.id);

    try {
      await deleteEvent(event.id);

      setDeleteTarget(null);
      setSelectedEvent(null);

      showToast("Event deleted. Products have been kept.");
      await loadEvents();
    } catch (error) {
      console.error(error);
      showToast(error.message || "Could not delete event.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* Notifications */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className={`fixed right-4 top-4 z-[200] flex max-w-[calc(100%-2rem)] items-center gap-3 border p-4 shadow-xl ${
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

            <button onClick={() => setToast(null)} aria-label="Close notification">
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs uppercase tracking-[3px] text-luxury-gold">
            Store Management
          </p>

          <h1 className="mt-2 font-serif text-3xl sm:text-4xl">
            Events
          </h1>

          <p className="mt-2 text-sm text-luxury-muted">
            Create and manage seasonal events and promotions.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 bg-luxury-gold px-5 py-3 text-sm font-semibold text-luxury-bg hover:bg-luxury-goldLight"
        >
          <Plus size={18} />
          Create Event
        </button>
      </div>

      {/* Compact overview */}
      <div className="grid grid-cols-3 divide-x divide-luxury-gold/10 border border-luxury-gold/20 bg-luxury-surface">
        {[
          ["Active", activeCount, "text-green-400"],
          ["Upcoming", upcomingCount, "text-blue-400"],
          ["Expired", expiredCount, "text-red-400"],
        ].map(([label, value, color]) => (
          <div key={label} className="px-3 py-4 sm:px-5">
            <p className="text-xs text-luxury-muted sm:text-sm">
              {label}
            </p>
            <p className={`mt-1 text-xl font-semibold sm:text-2xl ${color}`}>
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-muted"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events..."
            className="w-full border border-luxury-gold/20 bg-luxury-surface py-3 pl-10 pr-4 text-sm outline-none focus:border-luxury-gold"
          />
        </div>

        <div className="relative sm:w-44">
          <Filter
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-luxury-gold"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full appearance-none border border-luxury-gold/20 bg-luxury-surface py-3 pl-9 pr-8 text-sm text-luxury-cream outline-none focus:border-luxury-gold"
          >
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Expired">Expired</option>
          </select>
        </div>

        <div className="relative sm:w-44">
          <ArrowUpDown
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-luxury-gold"
          />

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full appearance-none border border-luxury-gold/20 bg-luxury-surface py-3 pl-9 pr-8 text-sm text-luxury-cream outline-none focus:border-luxury-gold"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="start-date">Start date</option>
            <option value="name">Name A-Z</option>
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-luxury-muted">
          {filteredEvents.length} event{filteredEvents.length !== 1 ? "s" : ""} found
        </p>

        {(search || statusFilter !== "All") && (
          <button
            onClick={() => {
              setSearch("");
              setStatusFilter("All");
            }}
            className="text-xs text-luxury-gold hover:text-luxury-goldLight"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Event cards */}
      {loading ? (
        <div className="flex justify-center gap-3 py-16 text-luxury-muted">
          <LoaderCircle className="animate-spin text-luxury-gold" />
          Loading events...
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="border border-luxury-gold/20 bg-luxury-surface py-14 text-center">
          <CalendarDays size={34} className="mx-auto text-luxury-gold" />

          <p className="mt-4 text-luxury-cream">
            {events.length === 0 ? "No events created yet." : "No matching events found."}
          </p>

          <p className="mt-2 text-sm text-luxury-muted">
            {events.length === 0
              ? "Create your first event to get started."
              : "Try changing your search or filters."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filteredEvents.map((event) => {
            const status = getStatus(event);
            const count = productCounts[event.id] || 0;

            return (
              <motion.div
                key={event.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex min-w-0 flex-col overflow-hidden border border-luxury-gold/20 bg-luxury-surface"
              >
                {event.imageUrl ? (
                  <img
                    src={event.imageUrl}
                    alt={event.name}
                    className="h-28 w-full object-cover sm:h-32"
                  />
                ) : (
                  <div className="flex h-28 items-center justify-center bg-luxury-card sm:h-32">
                    <CalendarDays size={30} className="text-luxury-muted" />
                  </div>
                )}

                <div className="flex flex-1 flex-col gap-2 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span
                      className={`border px-2 py-1 text-[10px] ${statusStyles[status]}`}
                    >
                      {status}
                    </span>

                    <span className="flex items-center gap-1 text-[10px] text-luxury-muted">
                      <Package size={11} />
                      {count}
                    </span>
                  </div>

                  <h2 className="line-clamp-2 text-sm font-semibold text-luxury-cream">
                    {event.name}
                  </h2>

                  <p className="line-clamp-2 min-h-8 text-xs text-luxury-muted">
                    {event.description || "No description provided."}
                  </p>

                  <button
                    onClick={() => setSelectedEvent(event)}
                    className="mt-auto flex w-full items-center justify-center gap-2 border border-luxury-gold/40 py-2 text-xs font-medium text-luxury-gold transition hover:bg-luxury-gold hover:text-luxury-bg"
                  >
                    <Eye size={14} />
                    View
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Event details popup */}
      <AnimatePresence>
        {selectedEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedEvent(null)}
            className="fixed inset-0 z-[140] flex items-center justify-center overflow-y-auto bg-black/80 p-3 sm:p-5"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="my-auto max-h-[94vh] w-full max-w-xl overflow-y-auto border border-luxury-gold/30 bg-luxury-surface"
            >
              <div className="flex items-center justify-between border-b border-luxury-gold/10 p-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[2px] text-luxury-gold">
                    Event Details
                  </p>
                  <h2 className="mt-1 text-lg font-semibold">
                    {selectedEvent.name}
                  </h2>
                </div>

                <button
                  onClick={() => setSelectedEvent(null)}
                  className="p-2 text-luxury-muted hover:text-luxury-cream"
                  aria-label="Close details"
                >
                  <X size={20} />
                </button>
              </div>

              {selectedEvent.imageUrl ? (
                <img
                  src={selectedEvent.imageUrl}
                  alt={selectedEvent.name}
                  className="max-h-64 w-full object-cover"
                />
              ) : (
                <div className="flex h-40 items-center justify-center bg-luxury-card">
                  <CalendarDays size={42} className="text-luxury-muted" />
                </div>
              )}

              <div className="space-y-5 p-4 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs uppercase tracking-wider text-luxury-muted">
                    Current status
                  </span>

                  <span className={`border px-3 py-1 text-xs ${statusStyles[getStatus(selectedEvent)]}`}>
                    {getStatus(selectedEvent)}
                  </span>
                </div>

                <div>
                  <p className="mb-2 text-xs uppercase tracking-wider text-luxury-gold">
                    Description
                  </p>
                  <p className="whitespace-pre-wrap text-sm leading-6 text-luxury-cream">
                    {selectedEvent.description || "No description provided."}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="border border-luxury-gold/10 bg-luxury-bg p-3">
                    <div className="mb-2 flex items-center gap-2 text-xs text-luxury-gold">
                      <Clock size={14} />
                      Starts
                    </div>
                    <p className="text-sm text-luxury-cream">
                      {formatDate(selectedEvent.startsAt)}
                    </p>
                  </div>

                  <div className="border border-luxury-gold/10 bg-luxury-bg p-3">
                    <div className="mb-2 flex items-center gap-2 text-xs text-luxury-gold">
                      <Clock size={14} />
                      Ends
                    </div>
                    <p className="text-sm text-luxury-cream">
                      {formatDate(selectedEvent.endsAt)}
                    </p>
                  </div>

                  <div className="border border-luxury-gold/10 bg-luxury-bg p-3 sm:col-span-2">
                    <div className="mb-2 flex items-center gap-2 text-xs text-luxury-gold">
                      <Package size={14} />
                      Assigned products
                    </div>
                    <p className="text-lg font-semibold text-luxury-cream">
                      {productCounts[selectedEvent.id] || 0}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 border-t border-luxury-gold/10 pt-4 sm:flex-row">
                  <button
                    onClick={() => openEditForm(selectedEvent)}
                    className="flex flex-1 items-center justify-center gap-2 border border-luxury-gold/40 py-3 text-sm text-luxury-gold hover:bg-luxury-gold/10"
                  >
                    <Edit size={16} />
                    Edit Event
                  </button>

                  <button
                    onClick={() => setDeleteTarget(selectedEvent)}
                    className="flex flex-1 items-center justify-center gap-2 border border-red-400/30 py-3 text-sm text-red-400 hover:bg-red-400/10"
                  >
                    <Trash2 size={16} />
                    Delete Event
                  </button>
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
            className="fixed inset-0 z-[150] flex items-center justify-center overflow-y-auto bg-black/80 p-3 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="my-auto max-h-[95vh] w-full max-w-xl overflow-y-auto border border-luxury-gold/30 bg-luxury-surface p-5 sm:p-8"
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[3px] text-luxury-gold">
                    Event Management
                  </p>
                  <h2 className="mt-2 font-serif text-2xl">
                    {editingId ? "Edit Event" : "Create Event"}
                  </h2>
                </div>

                <button
                  onClick={closeForm}
                  disabled={saving}
                  aria-label="Close form"
                >
                  <X size={22} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm text-luxury-muted">
                    Event Name
                  </label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    placeholder="e.g. Christmas Celebration"
                    className="w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-luxury-muted">
                    Description
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    rows="3"
                    placeholder="Describe this event..."
                    className="w-full resize-none border border-luxury-gold/20 bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-luxury-muted">
                    Event Banner
                  </label>

                  <label className="flex cursor-pointer items-center justify-center gap-3 border border-dashed border-luxury-gold/40 bg-luxury-bg p-5 text-sm hover:border-luxury-gold">
                    <ImagePlus size={21} className="text-luxury-gold" />
                    Choose Banner Image

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImage}
                      className="hidden"
                    />
                  </label>

                  <p className="mt-2 text-xs text-luxury-muted">
                    JPG, PNG or WebP. Maximum 5MB.
                  </p>

                  {preview && (
                    <div className="relative mt-3">
                      <img
                        src={preview}
                        alt="Event banner preview"
                        className="h-44 w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute right-2 top-2 bg-red-500 p-2 text-white"
                        aria-label="Remove banner"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm text-luxury-muted">
                    Start Date and Time (Nigeria)
                  </label>

                  <input
                    type="datetime-local"
                    value={form.startsAt}
                    onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
                    required
                    className="w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm text-luxury-cream outline-none focus:border-luxury-gold"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-luxury-muted">
                    End Date and Time (Nigeria)
                  </label>

                  <input
                    type="datetime-local"
                    value={form.endsAt}
                    onChange={(e) => setForm({ ...form, endsAt: e.target.value })}
                    required
                    className="w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm text-luxury-cream outline-none focus:border-luxury-gold"
                  />

                  <p className="mt-2 text-xs text-luxury-muted">
                    The event expires at the exact selected minute.
                  </p>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-luxury-gold/10 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeForm}
                    disabled={saving}
                    className="border border-luxury-gold/30 px-5 py-3 text-sm"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center justify-center gap-2 bg-luxury-gold px-6 py-3 text-sm font-semibold text-luxury-bg disabled:opacity-60"
                  >
                    {saving && <LoaderCircle size={17} className="animate-spin" />}
                    {saving
                      ? "Saving..."
                      : editingId
                        ? "Save Changes"
                        : "Create Event"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete confirmation */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[180] flex items-center justify-center bg-black/80 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-md border border-red-400/30 bg-luxury-surface p-6"
            >
              <div className="mb-4 flex items-center gap-3">
                <div className="bg-red-400/10 p-3 text-red-400">
                  <Trash2 size={21} />
                </div>

                <div>
                  <h3 className="font-semibold text-luxury-cream">
                    Delete Event?
                  </h3>
                  <p className="text-xs text-luxury-muted">
                    This action cannot be undone.
                  </p>
                </div>
              </div>

              <p className="text-sm leading-6 text-luxury-muted">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-luxury-cream">
                  {deleteTarget.name}
                </span>
                ?
              </p>

              {(productCounts[deleteTarget.id] || 0) > 0 && (
                <p className="mt-3 border border-luxury-gold/20 bg-luxury-bg p-3 text-xs leading-5 text-luxury-gold">
                  {productCounts[deleteTarget.id]} assigned product(s) will remain
                  in your store without this event.
                </p>
              )}

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setDeleteTarget(null)}
                  disabled={deletingId === deleteTarget.id}
                  className="flex-1 border border-luxury-gold/30 py-3 text-sm text-luxury-cream"
                >
                  Cancel
                </button>

                <button
                  onClick={handleDelete}
                  disabled={deletingId === deleteTarget.id}
                  className="flex flex-1 items-center justify-center gap-2 bg-red-500 py-3 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {deletingId === deleteTarget.id ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Trash2 size={16} />
                  )}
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
