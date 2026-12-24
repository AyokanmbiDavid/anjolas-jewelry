
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  X,
  Store,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { signIn, user, profile, loading } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [showDestination, setShowDestination] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const loginHandled = useRef(false);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(null), 4000);

    return () => clearTimeout(timer);
  }, [toast]);

  // Decide where to send the user after authentication.
  useEffect(() => {
    if (loading || !user || !profile || loginHandled.current) {
      return;
    }

    loginHandled.current = true;

    if (profile.role === "admin") {
      setToast({
        type: "success",
        message: "Welcome back, administrator!",
      });
      setShowDestination(true);
      return;
    }

    navigate("/", { replace: true });
  }, [user, profile, loading, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setSubmitting(true);

    try {
      loginHandled.current = false;

      await signIn(
        form.email.trim(),
        form.password
      );

      setToast({
        type: "success",
        message: "Login successful. Welcome back!",
      });
    } catch (error) {
      setToast({
        type: "error",
        message: error.message || "Unable to sign in.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const goToStore = () => {
    setShowDestination(false);
    navigate("/", { replace: true });
  };

  const goToAdmin = () => {
    setShowDestination(false);
    navigate("/admin", { replace: true });
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-luxury-bg px-5 py-12 text-luxury-cream">

      {/* Background decoration */}
      <div className="absolute -left-32 top-10 h-72 w-72 rounded-full bg-luxury-gold/5 blur-3xl" />
      <div className="absolute -right-32 bottom-10 h-72 w-72 rounded-full bg-luxury-gold/5 blur-3xl" />

      {/* Toast notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed right-4 top-4 z-[100] flex max-w-sm items-center gap-3 border bg-luxury-surface p-4 shadow-xl ${
              toast.type === "success"
                ? "border-luxury-gold/40"
                : "border-red-500/30"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle
                className="shrink-0 text-luxury-gold"
                size={20}
              />
            ) : (
              <AlertCircle
                className="shrink-0 text-red-400"
                size={20}
              />
            )}

            <p className="flex-1 text-sm">
              {toast.message}
            </p>

            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Close notification"
            >
              <X size={17} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Login card */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md border border-luxury-border bg-luxury-surface p-7 sm:p-10"
      >
        <Link
          to="/"
          className="block text-center font-display text-2xl tracking-[3px]"
        >
          ANJOLA'S{" "}
          <span className="text-luxury-gold">
            JEWELRY
          </span>
        </Link>

        <div className="mt-12 text-center">
          <p className="text-[10px] tracking-[4px] text-luxury-gold">
            WELCOME BACK
          </p>

          <h1 className="mt-3 font-display text-4xl">
            Sign in
          </h1>

          <p className="mt-3 text-sm text-luxury-muted">
            Welcome back. Your favorite pieces are waiting.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-10 space-y-6"
        >
          <div>
            <label className="mb-2 block text-xs text-luxury-muted">
              Email address
            </label>

            <input
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(event) =>
                setForm({
                  ...form,
                  email: event.target.value,
                })
              }
              placeholder="you@example.com"
              className="w-full border border-luxury-border bg-luxury-bg px-4 py-4 text-sm outline-none transition focus:border-luxury-gold"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs text-luxury-muted">
              Password
            </label>

            <div className="flex border border-luxury-border bg-luxury-bg focus-within:border-luxury-gold">
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={form.password}
                onChange={(event) =>
                  setForm({
                    ...form,
                    password: event.target.value,
                  })
                }
                placeholder="Enter your password"
                className="min-w-0 flex-1 bg-transparent px-4 py-4 text-sm outline-none"
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                className="px-4 text-luxury-muted hover:text-luxury-gold"
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-3 bg-luxury-gold py-4 text-xs font-semibold tracking-[2px] text-luxury-bg transition hover:bg-luxury-goldLight disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "SIGNING IN..." : "SIGN IN"}

            {!submitting && <ArrowRight size={17} />}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-luxury-muted">
          Don't have an account?{" "}
          <Link
            to="/signup"
            className="text-luxury-gold hover:text-luxury-cream"
          >
            Create account
          </Link>
        </p>

        <Link
          to="/"
          className="mt-8 block text-center text-[10px] tracking-widest text-luxury-muted hover:text-luxury-gold"
        >
          ← BACK TO STORE
        </Link>
      </motion.div>

      {/* Admin destination popup */}
      <AnimatePresence>
        {showDestination && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 px-5 py-8 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 25, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              className="w-full max-w-md border border-luxury-gold/30 bg-luxury-surface p-7 sm:p-9"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center border border-luxury-gold/30 bg-luxury-gold/10">
                <ShieldCheck
                  size={27}
                  className="text-luxury-gold"
                />
              </div>

              <p className="mt-6 text-center text-[10px] tracking-[4px] text-luxury-gold">
                ADMINISTRATOR ACCESS
              </p>

              <h2 className="mt-3 text-center font-display text-3xl">
                Welcome back
              </h2>

              <p className="mt-3 text-center text-sm leading-6 text-luxury-muted">
                Where would you like to go?
              </p>

              <div className="mt-8 space-y-3">
                <button
                  type="button"
                  onClick={goToStore}
                  className="flex w-full items-center justify-between border border-luxury-border px-5 py-4 text-left transition hover:border-luxury-gold hover:bg-luxury-gold/5"
                >
                  <span className="flex items-center gap-3">
                    <Store
                      size={20}
                      className="text-luxury-gold"
                    />
                    <span>
                      <span className="block text-sm font-medium">
                        Go to Store
                      </span>
                      <span className="mt-1 block text-xs text-luxury-muted">
                        Visit the storefront
                      </span>
                    </span>
                  </span>

                  <ArrowRight
                    size={18}
                    className="text-luxury-gold"
                  />
                </button>

                <button
                  type="button"
                  onClick={goToAdmin}
                  className="flex w-full items-center justify-between bg-luxury-gold px-5 py-4 text-left text-luxury-bg transition hover:bg-luxury-goldLight"
                >
                  <span className="flex items-center gap-3">
                    <LayoutDashboard size={20} />
                    <span>
                      <span className="block text-sm font-semibold">
                        Go to Admin Dashboard
                      </span>
                      <span className="mt-1 block text-xs opacity-70">
                        Manage your jewelry store
                      </span>
                    </span>
                  </span>

                  <ArrowRight size={18} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
