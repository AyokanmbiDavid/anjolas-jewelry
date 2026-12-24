
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus, Edit, Trash2, X, CalendarDays, ImagePlus,
  CheckCircle, AlertCircle, LoaderCircle, Package,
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

const formatDate = (value) =>
  new Date(value).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  });

export default function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [productCounts, setProductCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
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
    return () => clearTimeout(toastTimer.current);
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setImageFile(null);
    setPreview("");
    setShowForm(true);
  };

  const openEditForm = (event) => {
    setEditingId(event.id);
    setForm({
      name: event.name,
      description: event.description,
      startsAt: toLocalDateTime(event.startsAt),
      endsAt: toLocalDateTime(event.endsAt),
      imageUrl: event.imageUrl,
    });
    setImageFile(null);
    setPreview(event.imageUrl);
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

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      showToast("Use JPG, PNG or WebP images.", "error");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast("Image must be smaller than 5MB.", "error");
      return;
    }

    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    showToast("Event banner selected.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.startsAt || !form.endsAt) {
      showToast("Complete the event name and dates.", "error");
      return;
    }

    const start = new Date(form.startsAt);
    const end = new Date(form.endsAt);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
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

      closeForm();
      await loadEvents();
    } catch (error) {
      console.error(error);
      showToast(error.message || "Could not save event.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (event) => {
    const count = productCounts[event.id] || 0;
    const message = count
      ? `Delete "${event.name}"? ${count} assigned product(s) will remain in your store without this event.`
      : `Delete "${event.name}"?`;

    if (!window.confirm(message)) return;

    setDeletingId(event.id);

    try {
      await deleteEvent(event.id);
      showToast("Event deleted. Products have been kept.");
      await loadEvents();
    } catch (error) {
      console.error(error);
      showToast(error.message || "Could not delete event.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const activeCount = events.filter((e) => getStatus(e) === "Active").length;
  const upcomingCount = events.filter((e) => getStatus(e) === "Upcoming").length;
  const expiredCount = events.filter((e) => getStatus(e) === "Expired").length;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className={`fixed right-4 top-4 z-[200] flex max-w-[calc(100%-2rem)] items-center gap-3 border p-4 shadow-xl ${toast.type === "error" ? "border-red-400/30 bg-[#241514] text-red-300" : "border-luxury-gold/30 bg-luxury-surface text-luxury-cream"}`}
          >
            {toast.type === "error" ? <AlertCircle size={19} className="text-red-400" /> : <CheckCircle size={19} className="text-luxury-gold" />}
            <p className="flex-1 text-sm">{toast.message}</p>
            <button onClick={() => setToast(null)} aria-label="Close notification"><X size={16} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs uppercase tracking-[3px] text-luxury-gold">Store Management</p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl">Events</h1>
          <p className="mt-2 text-sm text-luxury-muted">Create and manage seasonal events and promotions.</p>
        </div>
        <button onClick={openAddForm} className="flex items-center justify-center gap-2 bg-luxury-gold px-5 py-3 text-sm font-semibold text-luxury-bg hover:bg-luxury-goldLight">
          <Plus size={18} /> Create Event
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          ["Active Events", activeCount],
          ["Upcoming Events", upcomingCount],
          ["Expired Events", expiredCount],
        ].map(([label, value]) => (
          <div key={label} className="border border-luxury-gold/20 bg-luxury-surface p-5">
            <p className="text-sm text-luxury-muted">{label}</p>
            <p className="mt-3 text-3xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center gap-3 py-16 text-luxury-muted">
          <LoaderCircle className="animate-spin text-luxury-gold" /> Loading events...
        </div>
      ) : events.length === 0 ? (
        <div className="border border-luxury-gold/20 bg-luxury-surface py-16 text-center">
          <CalendarDays size={36} className="mx-auto text-luxury-gold" />
          <p className="mt-4 text-luxury-cream">No events created yet.</p>
          <p className="mt-2 text-sm text-luxury-muted">Create your first event to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => {
            const status = getStatus(event);
            const count = productCounts[event.id] || 0;

            return (
              <div key={event.id} className="overflow-hidden border border-luxury-gold/20 bg-luxury-surface">
                {event.imageUrl ? (
                  <img src={event.imageUrl} alt={event.name} className="h-48 w-full object-cover" />
                ) : (
                  <div className="flex h-48 items-center justify-center bg-luxury-card">
                    <CalendarDays size={40} className="text-luxury-muted" />
                  </div>
                )}
                <div className="space-y-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-serif text-2xl">{event.name}</h2>
                    <span className={`shrink-0 border px-2 py-1 text-xs ${status === "Active" ? "border-green-400/30 text-green-400" : status === "Upcoming" ? "border-blue-400/30 text-blue-400" : "border-red-400/30 text-red-400"}`}>
                      {status}
                    </span>
                  </div>
                  <p className="line-clamp-3 text-sm text-luxury-muted">{event.description || "No description provided."}</p>
                  <div className="space-y-2 border-t border-luxury-gold/10 pt-4 text-xs text-luxury-muted">
                    <p>Starts: {formatDate(event.startsAt)}</p>
                    <p>Ends: {formatDate(event.endsAt)}</p>
                    <p className="flex items-center gap-2 text-luxury-gold"><Package size={14} /> {count} assigned product(s)</p>
                  </div>
                  <div className="flex gap-2 border-t border-luxury-gold/10 pt-4">
                    <button onClick={() => openEditForm(event)} className="flex flex-1 items-center justify-center gap-2 border border-luxury-gold/30 py-2 text-sm hover:border-luxury-gold">
                      <Edit size={15} /> Edit
                    </button>
                    <button onClick={() => handleDelete(event)} disabled={deletingId === event.id} className="flex items-center justify-center border border-red-400/20 px-4 text-red-400 hover:bg-red-400/10 disabled:opacity-50" aria-label={`Delete ${event.name}`}>
                      {deletingId === event.id ? <LoaderCircle size={16} className="animate-spin" /> : <Trash2 size={16} />}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center overflow-y-auto bg-black/80 p-4">
          <div className="my-auto max-h-[95vh] w-full max-w-xl overflow-y-auto border border-luxury-gold/30 bg-luxury-surface p-5 sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[3px] text-luxury-gold">Event Management</p>
                <h2 className="mt-2 font-serif text-2xl">{editingId ? "Edit Event" : "Create Event"}</h2>
              </div>
              <button onClick={closeForm} disabled={saving} aria-label="Close form"><X size={22} /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm text-luxury-muted">Event Name</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g. Christmas Celebration" className="w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold" />
              </div>

              <div>
                <label className="mb-2 block text-sm text-luxury-muted">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows="3" placeholder="Describe this event..." className="w-full resize-none border border-luxury-gold/20 bg-luxury-bg p-3 text-sm outline-none focus:border-luxury-gold" />
              </div>

              <div>
                <label className="mb-2 block text-sm text-luxury-muted">Event Banner</label>
                <label className="flex cursor-pointer items-center justify-center gap-3 border border-dashed border-luxury-gold/40 bg-luxury-bg p-5 text-sm hover:border-luxury-gold">
                  <ImagePlus size={21} className="text-luxury-gold" /> Choose Banner Image
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImage} className="hidden" />
                </label>
                <p className="mt-2 text-xs text-luxury-muted">JPG, PNG or WebP. Maximum 5MB.</p>
                {preview && (
                  <div className="relative mt-3">
                    <img src={preview} alt="Event banner preview" className="h-44 w-full object-cover" />
                    <button type="button" onClick={() => { setImageFile(null); setPreview(""); setForm({ ...form, imageUrl: "" }); }} className="absolute right-2 top-2 bg-red-500 p-2 text-white" aria-label="Remove banner"><X size={15} /></button>
                  </div>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm text-luxury-muted">Start Date and Time (Nigeria)</label>
                <input type="datetime-local" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} required className="w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm text-luxury-cream outline-none focus:border-luxury-gold" />
              </div>

              <div>
                <label className="mb-2 block text-sm text-luxury-muted">End Date and Time (Nigeria)</label>
                <input type="datetime-local" value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} required className="w-full border border-luxury-gold/20 bg-luxury-bg p-3 text-sm text-luxury-cream outline-none focus:border-luxury-gold" />
                <p className="mt-2 text-xs text-luxury-muted">The event expires at the exact selected minute.</p>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-luxury-gold/10 pt-5 sm:flex-row sm:justify-end">
                <button type="button" onClick={closeForm} disabled={saving} className="border border-luxury-gold/30 px-5 py-3 text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="flex items-center justify-center gap-2 bg-luxury-gold px-6 py-3 text-sm font-semibold text-luxury-bg disabled:opacity-60">
                  {saving && <LoaderCircle size={17} className="animate-spin" />}
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
