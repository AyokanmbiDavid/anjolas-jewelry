import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Store, Phone, Mail, MapPin, Globe, MessageCircle,
  Save, CheckCircle, AlertCircle, X
} from "lucide-react";
import { STORE_SETTINGS } from "../../config/store";
import {
  getStoreSettings,
  saveStoreSettings
} from "../../services/storeSettingsService";

const SETTINGS_KEY = "anjola-store-settings";

const defaultSettings = {
  name: STORE_SETTINGS.name || "Anjola's Jewelry",
  whatsappNumber: STORE_SETTINGS.whatsappNumber || "",
  email: "",
  address: "",
  currency: STORE_SETTINGS.currency || "NGN",
  description: "Luxury jewelry for every occasion.",
};

export default function AdminSettings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let mounted = true;

    const loadSettings = async () => {
      try {
        const storedSettings = await getStoreSettings();

        if (storedSettings) {
          if (mounted) setSettings({ ...defaultSettings, ...storedSettings });
        } else {
          const legacy = localStorage.getItem(SETTINGS_KEY);
          const initialSettings = legacy
            ? { ...defaultSettings, ...JSON.parse(legacy) }
            : defaultSettings;

          const saved = await saveStoreSettings(initialSettings);
          if (mounted) setSettings(saved);

          if (legacy) localStorage.removeItem(SETTINGS_KEY);
        }
      } catch (error) {
        console.error("Could not load store settings:", error);
        if (mounted) {
          setToast({
            type: "error",
            message: "Could not load settings from Supabase. Please refresh and try again.",
          });
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadSettings();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setSettings((previous) => ({ ...previous, [name]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const saved = await saveStoreSettings(settings);
      setSettings(saved);
      localStorage.removeItem(SETTINGS_KEY);
      setToast({
        type: "success",
        message: "Store settings saved to Supabase successfully.",
      });
    } catch (error) {
      console.error("Could not save store settings:", error);
      setToast({
        type: "error",
        message: error.message || "Could not save settings. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full border border-luxury-gold/20 bg-luxury-bg px-4 py-3 text-sm text-luxury-cream outline-none transition focus:border-luxury-gold placeholder:text-luxury-muted";

  const labelClass =
    "mb-2 block text-xs uppercase tracking-wider text-luxury-muted";

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center text-sm text-luxury-muted">
        Loading store settings...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: 20 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: -20, x: 20 }}
            className={`fixed right-4 top-4 z-[200] flex w-[calc(100%-2rem)] max-w-sm items-center gap-3 border p-4 shadow-xl ${
              toast.type === "success"
                ? "border-green-500/30 bg-luxury-surface"
                : "border-red-500/30 bg-luxury-surface"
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

      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-luxury-gold">
          Store Management
        </p>
        <h1 className="mt-2 font-serif text-3xl text-luxury-cream sm:text-4xl">
          Settings
        </h1>
        <p className="mt-2 text-sm text-luxury-muted">
          Manage your store information and contact details.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <section className="border border-luxury-gold/20 bg-luxury-surface">
          <div className="flex items-center gap-3 border-b border-luxury-gold/20 p-5">
            <div className="border border-luxury-gold/20 p-3 text-luxury-gold">
              <Store size={20} />
            </div>
            <div>
              <h2 className="font-serif text-xl text-luxury-cream">Store Information</h2>
              <p className="mt-1 text-xs text-luxury-muted">Your business identity and description.</p>
            </div>
          </div>
          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Store Name</label>
              <input name="name" value={settings.name} onChange={handleChange} placeholder="Your store name" className={inputClass} required />
            </div>
            <div>
              <label className={labelClass}>Currency</label>
              <select name="currency" value={settings.currency} onChange={handleChange} className={inputClass}>
                <option value="NGN">Nigerian Naira (NGN)</option>
                <option value="USD">US Dollar (USD)</option>
                <option value="GBP">British Pound (GBP)</option>
                <option value="EUR">Euro (EUR)</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Store Description</label>
              <textarea name="description" value={settings.description} onChange={handleChange} rows={3} placeholder="Describe your jewelry store..." className={`${inputClass} resize-none`} />
            </div>
          </div>
        </section>

        <section className="border border-luxury-gold/20 bg-luxury-surface">
          <div className="flex items-center gap-3 border-b border-luxury-gold/20 p-5">
            <div className="border border-luxury-gold/20 p-3 text-luxury-gold">
              <MessageCircle size={20} />
            </div>
            <div>
              <h2 className="font-serif text-xl text-luxury-cream">Contact Information</h2>
              <p className="mt-1 text-xs text-luxury-muted">How customers can reach your business.</p>
            </div>
          </div>
          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>WhatsApp Number</label>
              <div className="flex items-center border border-luxury-gold/20 bg-luxury-bg px-3 focus-within:border-luxury-gold">
                <Phone size={17} className="shrink-0 text-luxury-gold" />
                <input name="whatsappNumber" value={settings.whatsappNumber} onChange={handleChange} placeholder="2348123456789" className="w-full bg-transparent px-3 py-3 text-sm text-luxury-cream outline-none placeholder:text-luxury-muted" />
              </div>
              <p className="mt-2 text-[11px] text-luxury-muted">Include your country code, without the plus sign.</p>
            </div>
            <div>
              <label className={labelClass}>Business Email</label>
              <div className="flex items-center border border-luxury-gold/20 bg-luxury-bg px-3 focus-within:border-luxury-gold">
                <Mail size={17} className="shrink-0 text-luxury-gold" />
                <input type="email" name="email" value={settings.email} onChange={handleChange} placeholder="hello@example.com" className="w-full bg-transparent px-3 py-3 text-sm text-luxury-cream outline-none placeholder:text-luxury-muted" />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Business Address</label>
              <div className="flex items-start border border-luxury-gold/20 bg-luxury-bg px-3 focus-within:border-luxury-gold">
                <MapPin size={17} className="mt-3 shrink-0 text-luxury-gold" />
                <textarea name="address" value={settings.address} onChange={handleChange} rows={2} placeholder="Enter your business address" className="w-full resize-none bg-transparent px-3 py-3 text-sm text-luxury-cream outline-none placeholder:text-luxury-muted" />
              </div>
            </div>
          </div>
        </section>

        <section className="border border-luxury-gold/20 bg-luxury-surface p-5">
          <div className="flex items-start gap-3">
            <div className="border border-luxury-gold/20 p-3 text-luxury-gold">
              <Globe size={20} />
            </div>
            <div>
              <h2 className="font-serif text-lg text-luxury-cream">Store Preferences</h2>
              <p className="mt-1 text-xs leading-5 text-luxury-muted">
                Your store settings are now stored in Supabase and can be shared across devices.
              </p>
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 bg-luxury-gold px-7 py-3 text-xs font-semibold uppercase tracking-widest text-luxury-bg transition hover:bg-luxury-goldLight disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Settings"}
          </motion.button>
        </div>
      </form>
    </div>
  );
}