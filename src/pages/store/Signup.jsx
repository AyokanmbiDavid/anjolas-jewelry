
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, ArrowRight, CheckCircle, AlertCircle, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Signup() {
  const navigate = useNavigate();
  const { signUp } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    gender: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const updateField = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (form.password.length < 6) {
      setToast({ type: "error", message: "Password must contain at least 6 characters." });
      return;
    }

    if (form.password !== form.confirmPassword) {
      setToast({ type: "error", message: "Your passwords do not match." });
      return;
    }

    setSubmitting(true);

    try {
      const result = await signUp(form);

      if (!result.session) {
        setToast({
          type: "error",
          message: "Account created, but no session was returned. Check your Supabase email confirmation setting.",
        });
        return;
      }

      setToast({ type: "success", message: "Your account has been created successfully!" });
      setTimeout(() => navigate("/account"), 1000);
    } catch (error) {
      setToast({ type: "error", message: error.message || "Could not create your account." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-luxury-bg px-5 py-12 text-luxury-cream">
      <div className="absolute -left-32 top-10 h-72 w-72 rounded-full bg-luxury-gold/5 blur-3xl" />
      <div className="absolute -right-32 bottom-10 h-72 w-72 rounded-full bg-luxury-gold/5 blur-3xl" />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed right-4 top-4 z-50 flex max-w-sm items-center gap-3 border bg-luxury-surface p-4 shadow-xl ${
              toast.type === "success" ? "border-luxury-gold/40" : "border-red-500/30"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle className="shrink-0 text-luxury-gold" size={20} />
            ) : (
              <AlertCircle className="shrink-0 text-red-400" size={20} />
            )}
            <p className="flex-1 text-sm">{toast.message}</p>
            <button type="button" onClick={() => setToast(null)} aria-label="Close notification">
              <X size={17} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-2xl border border-luxury-border bg-luxury-surface p-7 sm:p-10"
      >
        <Link to="/" className="block text-center font-display text-2xl tracking-[3px]">
          ANJOLA'S <span className="text-luxury-gold">JEWELRY</span>
        </Link>

        <div className="mt-10 text-center">
          <p className="text-[10px] tracking-[4px] text-luxury-gold">JOIN OUR WORLD</p>
          <h1 className="mt-3 font-display text-4xl">Create account</h1>
          <p className="mt-3 text-sm text-luxury-muted">
            Create an account for a more personal shopping experience.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs text-luxury-muted">First name</label>
              <input
                name="firstName"
                value={form.firstName}
                onChange={updateField}
                required
                autoComplete="given-name"
                placeholder="First name"
                className="w-full border border-luxury-border bg-luxury-bg px-4 py-4 text-sm outline-none focus:border-luxury-gold"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs text-luxury-muted">Last name</label>
              <input
                name="lastName"
                value={form.lastName}
                onChange={updateField}
                required
                autoComplete="family-name"
                placeholder="Last name"
                className="w-full border border-luxury-border bg-luxury-bg px-4 py-4 text-sm outline-none focus:border-luxury-gold"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs text-luxury-muted">Phone number</label>
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={updateField}
              required
              autoComplete="tel"
              placeholder="e.g. 08012345678"
              className="w-full border border-luxury-border bg-luxury-bg px-4 py-4 text-sm outline-none focus:border-luxury-gold"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs text-luxury-muted">Email address</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="w-full border border-luxury-border bg-luxury-bg px-4 py-4 text-sm outline-none focus:border-luxury-gold"
            />
            <p className="mt-2 text-[11px] text-luxury-muted">
              An email address is required, but it does not need to be verified with an inbox if confirmation is disabled.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-xs text-luxury-muted">Gender</label>
            <select
              name="gender"
              value={form.gender}
              onChange={updateField}
              required
              className="w-full border border-luxury-border bg-luxury-bg px-4 py-4 text-sm text-luxury-cream outline-none focus:border-luxury-gold"
            >
              <option value="" className="bg-luxury-bg">Select gender</option>
              <option value="Male" className="bg-luxury-bg">Male</option>
              <option value="Female" className="bg-luxury-bg">Female</option>
              <option value="Other" className="bg-luxury-bg">Other</option>
              <option value="Prefer not to say" className="bg-luxury-bg">Prefer not to say</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs text-luxury-muted">Password</label>
            <div className="flex border border-luxury-border bg-luxury-bg focus-within:border-luxury-gold">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={updateField}
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="At least 6 characters"
                className="min-w-0 flex-1 bg-transparent px-4 py-4 text-sm outline-none"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="px-4 text-luxury-muted hover:text-luxury-gold" aria-label="Toggle password visibility">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs text-luxury-muted">Confirm password</label>
            <div className="flex border border-luxury-border bg-luxury-bg focus-within:border-luxury-gold">
              <input
                name="confirmPassword"
                type={showConfirm ? "text" : "password"}
                value={form.confirmPassword}
                onChange={updateField}
                required
                autoComplete="new-password"
                placeholder="Enter your password again"
                className="min-w-0 flex-1 bg-transparent px-4 py-4 text-sm outline-none"
              />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="px-4 text-luxury-muted hover:text-luxury-gold" aria-label="Toggle confirm password visibility">
                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-3 bg-luxury-gold py-4 text-xs font-semibold tracking-[2px] text-luxury-bg transition hover:bg-luxury-goldLight disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
            {!submitting && <ArrowRight size={17} />}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-luxury-muted">
          Already have an account? <Link to="/login" className="text-luxury-gold hover:text-luxury-cream">Sign in</Link>
        </p>

        <Link to="/" className="mt-7 block text-center text-[10px] tracking-widest text-luxury-muted hover:text-luxury-gold">
          ← BACK TO STORE
        </Link>
      </motion.div>
    </main>
  );
}
