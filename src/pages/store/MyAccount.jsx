
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  UserRound, MapPin, Plus, Pencil, Trash2, Check,
  X, Save, LoaderCircle, AlertCircle, CheckCircle,
  Mail, Phone, LogOut, Home, Briefcase, MapPinned,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../services/supabaseClient";

const emptyAddress = {
  label: "Home",
  recipient_name: "",
  phone: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "Nigeria",
  is_default: false,
};

export default function MyAccount() {
  const { user, profile, refreshProfile, signOut } = useAuth();

  const [activeTab, setActiveTab] = useState("profile");
  const [profileForm, setProfileForm] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    gender: "",
  });

  const [addresses, setAddresses] = useState([]);
  const [addressForm, setAddressForm] = useState(emptyAddress);
  const [editingAddress, setEditingAddress] = useState(null);
  const [showAddressForm, setShowAddressForm] = useState(false);

  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = (type, message) => setToast({ type, message });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!profile) return;

    setProfileForm({
      first_name: profile.first_name || "",
      last_name: profile.last_name || "",
      phone: profile.phone || "",
      gender: profile.gender || "",
    });
  }, [profile]);

  useEffect(() => {
    if (user?.id) loadAddresses();
  }, [user?.id]);

  const loadAddresses = async () => {
    setLoadingAddresses(true);

    const { data, error } = await supabase
      .from("addresses")
      .select("*")
      .eq("user_id", user.id)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      notify("error", "Could not load your delivery addresses.");
    } else {
      setAddresses(data || []);
    }

    setLoadingAddresses(false);
  };

  const handleProfileChange = (event) => {
    setProfileForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);

    const firstName = profileForm.first_name.trim();
    const lastName = profileForm.last_name.trim();

    if (!firstName || !lastName) {
      notify("error", "First name and last name are required.");
      setSavingProfile(false);
      return;
    }

    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          first_name: firstName,
          last_name: lastName,
          full_name: `${firstName} ${lastName}`,
          phone: profileForm.phone.trim(),
          gender: profileForm.gender || null,
        })
        .eq("id", user.id);

      if (error) throw error;

      await refreshProfile();
      notify("success", "Your profile has been updated.");
    } catch (error) {
      notify("error", error.message || "Could not update your profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const openNewAddress = () => {
    setEditingAddress(null);
    setAddressForm(emptyAddress);
    setShowAddressForm(true);
  };

  const openEditAddress = (address) => {
    setEditingAddress(address.id);
    setAddressForm({
      label: address.label || "Home",
      recipient_name: address.recipient_name || "",
      phone: address.phone || "",
      address_line1: address.address_line1 || "",
      address_line2: address.address_line2 || "",
      city: address.city || "",
      state: address.state || "",
      postal_code: address.postal_code || "",
      country: address.country || "Nigeria",
      is_default: address.is_default || false,
    });
    setShowAddressForm(true);
  };

  const handleAddressChange = (event) => {
    const { name, value, type, checked } = event.target;

    setAddressForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const saveAddress = async (event) => {
    event.preventDefault();
    setSavingAddress(true);

    try {
      if (addressForm.is_default) {
        const { error } = await supabase
          .from("addresses")
          .update({ is_default: false })
          .eq("user_id", user.id);

        if (error) throw error;
      }

      const payload = {
        ...addressForm,
        user_id: user.id,
        recipient_name: addressForm.recipient_name.trim(),
        phone: addressForm.phone.trim(),
        address_line1: addressForm.address_line1.trim(),
        address_line2: addressForm.address_line2.trim(),
        city: addressForm.city.trim(),
        state: addressForm.state.trim(),
        postal_code: addressForm.postal_code.trim(),
        country: addressForm.country.trim(),
      };

      let result;

      if (editingAddress) {
        result = await supabase
          .from("addresses")
          .update(payload)
          .eq("id", editingAddress)
          .eq("user_id", user.id);
      } else {
        result = await supabase
          .from("addresses")
          .insert(payload);
      }

      if (result.error) throw result.error;

      setShowAddressForm(false);
      setEditingAddress(null);
      setAddressForm(emptyAddress);
      await loadAddresses();

      notify(
        "success",
        editingAddress ? "Address updated successfully." : "Address saved successfully."
      );
    } catch (error) {
      notify("error", error.message || "Could not save this address.");
    } finally {
      setSavingAddress(false);
    }
  };

  const deleteAddress = async (id) => {
    if (!window.confirm("Are you sure you want to delete this address?")) return;

    const { error } = await supabase
      .from("addresses")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      notify("error", error.message || "Could not delete this address.");
      return;
    }

    setAddresses((current) => current.filter((item) => item.id !== id));
    notify("success", "Address deleted successfully.");
  };

  const setDefaultAddress = async (id) => {
    try {
      const { error: clearError } = await supabase
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", user.id);

      if (clearError) throw clearError;

      const { error } = await supabase
        .from("addresses")
        .update({ is_default: true })
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;

      await loadAddresses();
      notify("success", "Default delivery address updated.");
    } catch (error) {
      notify("error", error.message || "Could not update default address.");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      notify("success", "You have been signed out.");
      window.location.href = "/login";
    } catch (error) {
      notify("error", error.message || "Could not sign out.");
    }
  };

  const tabs = [
    { id: "profile", label: "Personal Information", icon: UserRound },
    { id: "addresses", label: "Delivery Addresses", icon: MapPin },
  ];

  return (
    <main className="min-h-screen bg-luxury-bg px-4 py-10 text-luxury-cream sm:px-8 lg:px-12">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed right-4 top-4 z-[150] flex max-w-sm items-center gap-3 border bg-luxury-surface p-4 shadow-xl ${
              toast.type === "success"
                ? "border-luxury-gold/40"
                : "border-red-500/40"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle size={20} className="shrink-0 text-luxury-gold" />
            ) : (
              <AlertCircle size={20} className="shrink-0 text-red-400" />
            )}
            <p className="flex-1 text-sm">{toast.message}</p>
            <button type="button" onClick={() => setToast(null)} aria-label="Close notification">
              <X size={17} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col justify-between gap-5 border-b border-luxury-border pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs uppercase tracking-[0.3em] text-luxury-gold">
              Welcome to Anjola's Jewelry
            </p>
            <h1 className="font-display text-4xl sm:text-5xl">My Account</h1>
            <p className="mt-3 text-sm text-luxury-muted">
              Manage your personal information and delivery details.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 self-start border border-luxury-border px-5 py-3 text-xs uppercase tracking-widest text-luxury-muted transition hover:border-red-400 hover:text-red-400 sm:self-auto"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>

        <section className="mb-8 flex flex-col gap-5 border border-luxury-border bg-luxury-card p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-luxury-gold/40 bg-luxury-surface">
            <UserRound size={30} className="text-luxury-gold" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs uppercase tracking-[0.2em] text-luxury-gold">
              Customer Account
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl">
              {profile?.first_name || "Welcome"} {profile?.last_name || ""}
            </h2>
            <p className="mt-2 break-all text-sm text-luxury-muted">{user?.email}</p>
          </div>

          <div className="flex items-center gap-2 border border-luxury-border px-4 py-3 text-xs text-luxury-muted">
            <Check size={15} className="text-luxury-gold" />
            Signed in
          </div>
        </section>

        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="h-fit border border-luxury-border bg-luxury-card p-3">
            <p className="px-4 py-3 text-[10px] uppercase tracking-[0.25em] text-luxury-gold">
              Account Menu
            </p>

            {tabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setShowAddressForm(false);
                  }}
                  className={`flex w-full items-center gap-3 border-l-2 px-4 py-4 text-left text-sm transition ${
                    activeTab === tab.id
                      ? "border-luxury-gold bg-luxury-surface text-luxury-gold"
                      : "border-transparent text-luxury-muted hover:bg-luxury-surface hover:text-luxury-cream"
                  }`}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </aside>

          <section className="min-w-0">
            {activeTab === "profile" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="border border-luxury-border bg-luxury-card p-6 sm:p-8"
              >
                <div className="mb-8 border-b border-luxury-border pb-6">
                  <h2 className="font-display text-2xl">Personal Information</h2>
                  <p className="mt-2 text-sm text-luxury-muted">
                    Keep your account details up to date.
                  </p>
                </div>

                <form onSubmit={saveProfile} className="space-y-6">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-xs text-luxury-muted">First name</label>
                      <input
                        name="first_name"
                        value={profileForm.first_name}
                        onChange={handleProfileChange}
                        required
                        className="w-full border border-luxury-border bg-luxury-bg px-4 py-4 text-sm outline-none focus:border-luxury-gold"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs text-luxury-muted">Last name</label>
                      <input
                        name="last_name"
                        value={profileForm.last_name}
                        onChange={handleProfileChange}
                        required
                        className="w-full border border-luxury-border bg-luxury-bg px-4 py-4 text-sm outline-none focus:border-luxury-gold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs text-luxury-muted">Email address</label>
                    <div className="flex items-center gap-3 border border-luxury-border bg-luxury-bg px-4 py-4 text-sm text-luxury-muted">
                      <Mail size={17} className="shrink-0 text-luxury-gold" />
                      <span className="break-all">{user?.email}</span>
                    </div>
                    <p className="mt-2 text-[11px] text-luxury-muted">
                      Your login email is managed by Supabase Authentication.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs text-luxury-muted">Phone number</label>
                    <div className="flex items-center border border-luxury-border bg-luxury-bg focus-within:border-luxury-gold">
                      <Phone size={17} className="ml-4 shrink-0 text-luxury-gold" />
                      <input
                        name="phone"
                        type="tel"
                        value={profileForm.phone}
                        onChange={handleProfileChange}
                        placeholder="08012345678"
                        className="w-full bg-transparent px-4 py-4 text-sm outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs text-luxury-muted">Gender</label>
                    <select
                      name="gender"
                      value={profileForm.gender}
                      onChange={handleProfileChange}
                      className="w-full border border-luxury-border bg-luxury-bg px-4 py-4 text-sm outline-none focus:border-luxury-gold"
                    >
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="flex w-full items-center justify-center gap-3 bg-luxury-gold px-7 py-4 text-xs font-semibold uppercase tracking-widest text-luxury-bg transition hover:bg-luxury-goldLight disabled:opacity-60 sm:w-auto"
                  >
                    {savingProfile ? (
                      <LoaderCircle size={17} className="animate-spin" />
                    ) : (
                      <Save size={17} />
                    )}
                    {savingProfile ? "Saving..." : "Save Changes"}
                  </button>
                </form>
              </motion.div>
            )}

            {activeTab === "addresses" && (
              <motion.div
                key="addresses"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-display text-2xl">Delivery Addresses</h2>
                    <p className="mt-2 text-sm text-luxury-muted">
                      Save and manage your delivery locations.
                    </p>
                  </div>

                  {!showAddressForm && (
                    <button
                      type="button"
                      onClick={openNewAddress}
                      className="flex items-center justify-center gap-2 bg-luxury-gold px-5 py-3 text-xs font-semibold uppercase tracking-widest text-luxury-bg transition hover:bg-luxury-goldLight"
                    >
                      <Plus size={17} />
                      Add Address
                    </button>
                  )}
                </div>

                {showAddressForm && (
                  <form
                    onSubmit={saveAddress}
                    className="mb-6 border border-luxury-gold/40 bg-luxury-card p-6 sm:p-8"
                  >
                    <div className="mb-6 flex items-center justify-between">
                      <h3 className="font-display text-xl">
                        {editingAddress ? "Edit Address" : "Add New Address"}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        aria-label="Close address form"
                        className="text-luxury-muted hover:text-luxury-cream"
                      >
                        <X size={20} />
                      </button>
                    </div>

                    <div className="mb-5">
                      <label className="mb-2 block text-xs text-luxury-muted">Address label</label>
                      <select
                        name="label"
                        value={addressForm.label}
                        onChange={handleAddressChange}
                        className="w-full border border-luxury-border bg-luxury-bg px-4 py-3 text-sm outline-none focus:border-luxury-gold"
                      >
                        <option value="Home">Home</option>
                        <option value="Work">Work</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-xs text-luxury-muted">Recipient name</label>
                        <input
                          name="recipient_name"
                          value={addressForm.recipient_name}
                          onChange={handleAddressChange}
                          required
                          placeholder="Full name"
                          className="w-full border border-luxury-border bg-luxury-bg px-4 py-3 text-sm outline-none focus:border-luxury-gold"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs text-luxury-muted">Phone number</label>
                        <input
                          name="phone"
                          type="tel"
                          value={addressForm.phone}
                          onChange={handleAddressChange}
                          required
                          placeholder="08012345678"
                          className="w-full border border-luxury-border bg-luxury-bg px-4 py-3 text-sm outline-none focus:border-luxury-gold"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-xs text-luxury-muted">Street address</label>
                        <input
                          name="address_line1"
                          value={addressForm.address_line1}
                          onChange={handleAddressChange}
                          required
                          placeholder="House number, street name"
                          className="w-full border border-luxury-border bg-luxury-bg px-4 py-3 text-sm outline-none focus:border-luxury-gold"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-xs text-luxury-muted">Apartment, suite or landmark (optional)</label>
                        <input
                          name="address_line2"
                          value={addressForm.address_line2}
                          onChange={handleAddressChange}
                          placeholder="Apartment, floor, nearby landmark"
                          className="w-full border border-luxury-border bg-luxury-bg px-4 py-3 text-sm outline-none focus:border-luxury-gold"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs text-luxury-muted">City / Town</label>
                        <input
                          name="city"
                          value={addressForm.city}
                          onChange={handleAddressChange}
                          required
                          className="w-full border border-luxury-border bg-luxury-bg px-4 py-3 text-sm outline-none focus:border-luxury-gold"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs text-luxury-muted">State</label>
                        <input
                          name="state"
                          value={addressForm.state}
                          onChange={handleAddressChange}
                          required
                          placeholder="e.g. Lagos"
                          className="w-full border border-luxury-border bg-luxury-bg px-4 py-3 text-sm outline-none focus:border-luxury-gold"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs text-luxury-muted">Postal code (optional)</label>
                        <input
                          name="postal_code"
                          value={addressForm.postal_code}
                          onChange={handleAddressChange}
                          className="w-full border border-luxury-border bg-luxury-bg px-4 py-3 text-sm outline-none focus:border-luxury-gold"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs text-luxury-muted">Country</label>
                        <input
                          name="country"
                          value={addressForm.country}
                          onChange={handleAddressChange}
                          required
                          className="w-full border border-luxury-border bg-luxury-bg px-4 py-3 text-sm outline-none focus:border-luxury-gold"
                        />
                      </div>
                    </div>

                    <label className="mt-6 flex cursor-pointer items-center gap-3 text-sm text-luxury-muted">
                      <input
                        type="checkbox"
                        name="is_default"
                        checked={addressForm.is_default}
                        onChange={handleAddressChange}
                        className="h-4 w-4 accent-[#C5A46D]"
                      />
                      Set as my default delivery address
                    </label>

                    <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                      <button
                        type="submit"
                        disabled={savingAddress}
                        className="flex items-center justify-center gap-2 bg-luxury-gold px-6 py-3 text-xs font-semibold uppercase tracking-widest text-luxury-bg hover:bg-luxury-goldLight disabled:opacity-60"
                      >
                        {savingAddress ? <LoaderCircle size={16} className="animate-spin" /> : <Save size={16} />}
                        {savingAddress ? "Saving..." : "Save Address"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className="border border-luxury-border px-6 py-3 text-xs uppercase tracking-widest text-luxury-muted hover:text-luxury-cream"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {loadingAddresses ? (
                  <div className="flex items-center justify-center border border-luxury-border bg-luxury-card p-12 text-luxury-gold">
                    <LoaderCircle size={25} className="animate-spin" />
                  </div>
                ) : addresses.length === 0 ? (
                  <div className="border border-luxury-border bg-luxury-card px-6 py-14 text-center">
                    <MapPinned size={35} className="mx-auto text-luxury-gold" />
                    <h3 className="mt-5 font-display text-xl">No saved addresses</h3>
                    <p className="mt-2 text-sm text-luxury-muted">
                      Add a delivery address to make checkout easier.
                    </p>
                    {!showAddressForm && (
                      <button
                        type="button"
                        onClick={openNewAddress}
                        className="mt-6 border border-luxury-gold px-6 py-3 text-xs uppercase tracking-widest text-luxury-gold hover:bg-luxury-gold hover:text-luxury-bg"
                      >
                        Add Your First Address
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {addresses.map((address) => (
                      <article
                        key={address.id}
                        className={`border bg-luxury-card p-5 ${
                          address.is_default ? "border-luxury-gold/60" : "border-luxury-border"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center border border-luxury-border bg-luxury-surface text-luxury-gold">
                              {address.label === "Work" ? <Briefcase size={19} /> : <Home size={19} />}
                            </div>
                            <div>
                              <h3 className="font-display text-lg">{address.label}</h3>
                              {address.is_default && (
                                <span className="mt-1 inline-block text-[9px] uppercase tracking-widest text-luxury-gold">
                                  Default address
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <button
                              type="button"
                              onClick={() => openEditAddress(address)}
                              aria-label="Edit address"
                              className="text-luxury-muted hover:text-luxury-gold"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteAddress(address.id)}
                              aria-label="Delete address"
                              className="text-luxury-muted hover:text-red-400"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>

                        <div className="mt-5 space-y-2 text-sm">
                          <p className="font-medium">{address.recipient_name}</p>
                          <p className="text-luxury-muted">{address.phone}</p>
                          <p className="leading-6 text-luxury-muted">
                            {address.address_line1}
                            {address.address_line2 && `, ${address.address_line2}`}
                            {`, ${address.city}, ${address.state}, ${address.country}`}
                            {address.postal_code && `, ${address.postal_code}`}
                          </p>
                        </div>

                        {!address.is_default && (
                          <button
                            type="button"
                            onClick={() => setDefaultAddress(address.id)}
                            className="mt-5 border-t border-luxury-border pt-4 text-[10px] uppercase tracking-widest text-luxury-gold hover:text-luxury-cream"
                          >
                            Set as default
                          </button>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
