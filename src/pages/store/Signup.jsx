
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, ArrowRight, AlertCircle, X } from "lucide-react";

export default function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (form.password.length < 6) {
      setToast({ type: "error", message: "Password must contain at least 6 characters." });
      return;
    }

    if (form.password !== form.confirmPassword) {
      setToast({ type: "error", message: "Passwords do not match." });
      return;
    }

    setToast({ type: "error", message: "Account creation is not connected yet. Coming soon!" });
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-luxury-bg px-5 py-12 text-luxury-cream">
      <div className="absolute -left-32 top-10 h-72 w-72 rounded-full bg-luxury-gold/5 blur-3xl" />
      <div className="absolute -right-32 bottom-10 h-72 w-72 rounded-full bg-luxury-gold/5 blur-3xl" />

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="fixed right-4 top-4 z-50 flex max-w-sm items-center gap-3 border border-red-500/30 bg-luxury-surface p-4 shadow-xl">
            <AlertCircle className="shrink-0 text-red-400" size={20} />
            <p className="flex-1 text-sm">{toast.message}</p>
            <button onClick={() => setToast(null)}><X size={17} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 w-full max-w-md border border-luxury-border bg-luxury-surface p-7 sm:p-10">
        <Link to="/" className="block text-center font-display text-2xl tracking-[3px]">
          ANJOLA'S <span className="text-luxury-gold">JEWELRY</span>
        </Link>

        <div className="mt-10 text-center">
          <p className="text-[10px] tracking-[4px] text-luxury-gold">JOIN OUR WORLD</p>
          <h1 className="mt-3 font-display text-4xl">Create account</h1>
          <p className="mt-3 text-sm text-luxury-muted">Create an account for a more personal shopping experience.</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {[
            { label: "Full name", key: "name", type: "text", placeholder: "Your full name" },
            { label: "Email address", key: "email", type: "email", placeholder: "you@example.com" },
            { label: "Phone number", key: "phone", type: "tel", placeholder: "Your phone number" },
          ].map((field) => (
            <div key={field.key}>
              <label className="mb-2 block text-xs text-luxury-muted">{field.label}</label>
              <input type={field.type} required value={form[field.key]} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} placeholder={field.placeholder} className="w-full border border-luxury-border bg-luxury-bg px-4 py-4 text-sm outline-none transition focus:border-luxury-gold" />
            </div>
          ))}

          <div>
            <label className="mb-2 block text-xs text-luxury-muted">Password</label>
            <div className="flex border border-luxury-border bg-luxury-bg focus-within:border-luxury-gold">
              <input type={showPassword ? "text" : "password"} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 6 characters" className="min-w-0 flex-1 bg-transparent px-4 py-4 text-sm outline-none" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="px-4 text-luxury-muted hover:text-luxury-gold" aria-label="Toggle password visibility">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs text-luxury-muted">Confirm password</label>
            <div className="flex border border-luxury-border bg-luxury-bg focus-within:border-luxury-gold">
              <input type={showConfirm ? "text" : "password"} required value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} placeholder="Confirm your password" className="min-w-0 flex-1 bg-transparent px-4 py-4 text-sm outline-none" />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="px-4 text-luxury-muted hover:text-luxury-gold" aria-label="Toggle confirm password visibility">
                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="flex w-full items-center justify-center gap-3 bg-luxury-gold py-4 text-xs font-semibold tracking-[2px] text-luxury-bg transition hover:bg-luxury-goldLight">
            CREATE ACCOUNT <ArrowRight size={17} />
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-luxury-muted">
          Already have an account? <Link to="/login" className="text-luxury-gold hover:text-luxury-cream">Sign in</Link>
        </p>

        <Link to="/" className="mt-7 block text-center text-[10px] tracking-widest text-luxury-muted hover:text-luxury-gold">← BACK TO STORE</Link>
      </motion.div>
    </main>
  );
}
