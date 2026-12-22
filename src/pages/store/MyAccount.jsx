
import { Link } from "react-router-dom";
import {
  UserRound,
  Package,
  MapPin,
  Settings,
  Heart,
  ShoppingBag,
  ArrowRight,
  LockKeyhole,
} from "lucide-react";

const accountSections = [
  {
    icon: Package,
    title: "My Orders",
    description: "View your purchases and track order status.",
    status: "Coming soon",
  },
  {
    icon: MapPin,
    title: "Delivery Addresses",
    description: "Manage your preferred delivery information.",
    status: "Coming soon",
  },
  {
    icon: Settings,
    title: "Account Settings",
    description: "Manage your personal information and preferences.",
    status: "Coming soon",
  },
];

export default function MyAccount() {
  return (
    <main className="min-h-screen bg-luxury-bg px-4 py-12 text-luxury-cream sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">

        {/* Page Heading */}
        <div className="mb-12 border-b border-luxury-border pb-8">
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-luxury-gold">
            Welcome to Anjola's Jewelry
          </p>

          <h1 className="font-serif text-4xl sm:text-5xl">
            My Account
          </h1>

          <p className="mt-4 text-sm text-luxury-muted">
            Your personal space to manage your shopping experience.
          </p>
        </div>

        {/* Guest Welcome */}
        <section className="mb-10 border border-luxury-border bg-luxury-card p-6 sm:p-10">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-luxury-gold/40 bg-luxury-surface">
              <UserRound size={30} className="text-luxury-gold" />
            </div>

            <div className="flex-1">
              <p className="mb-2 text-xs uppercase tracking-[0.2em] text-luxury-gold">
                Guest Account
              </p>

              <h2 className="font-serif text-2xl sm:text-3xl">
                Welcome, Jewellery Lover
              </h2>

              <p className="mt-2 text-sm leading-6 text-luxury-muted">
                You are currently shopping as a guest.
                Account registration and sign-in will be available
                when customer accounts are connected.
              </p>
            </div>

            <div className="flex items-center gap-2 border border-luxury-border px-4 py-3 text-xs uppercase tracking-widest text-luxury-muted">
              <LockKeyhole size={15} />
              Guest Mode
            </div>
          </div>
        </section>

        {/* Quick Links */}
        <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            to="/wishlist"
            className="group flex items-center justify-between border border-luxury-border bg-luxury-card p-6 transition hover:border-luxury-gold"
          >
            <div className="flex items-center gap-4">
              <Heart size={24} className="text-luxury-gold" />

              <div>
                <h3 className="font-serif text-lg">My Wishlist</h3>
                <p className="mt-1 text-xs text-luxury-muted">
                  View your favourite pieces
                </p>
              </div>
            </div>

            <ArrowRight
              size={18}
              className="text-luxury-gold transition group-hover:translate-x-1"
            />
          </Link>

          <Link
            to="/cart"
            className="group flex items-center justify-between border border-luxury-border bg-luxury-card p-6 transition hover:border-luxury-gold"
          >
            <div className="flex items-center gap-4">
              <ShoppingBag size={24} className="text-luxury-gold" />

              <div>
                <h3 className="font-serif text-lg">Shopping Bag</h3>
                <p className="mt-1 text-xs text-luxury-muted">
                  Review your selected items
                </p>
              </div>
            </div>

            <ArrowRight
              size={18}
              className="text-luxury-gold transition group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Account Management */}
        <div className="mb-6">
          <p className="mb-2 text-xs uppercase tracking-[0.25em] text-luxury-gold">
            Personal Dashboard
          </p>

          <h2 className="font-serif text-2xl">
            Account Management
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {accountSections.map((section) => {
            const Icon = section.icon;

            return (
              <div
                key={section.title}
                className="border border-luxury-border bg-luxury-card p-6"
              >
                <Icon
                  size={25}
                  className="mb-6 text-luxury-gold"
                />

                <h3 className="font-serif text-xl">
                  {section.title}
                </h3>

                <p className="mt-3 min-h-12 text-sm leading-6 text-luxury-muted">
                  {section.description}
                </p>

                <div className="mt-6 border-t border-luxury-border pt-4">
                  <span className="text-[10px] uppercase tracking-widest text-luxury-muted">
                    {section.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Continue Shopping */}
        <div className="mt-12 border border-luxury-border p-8 text-center sm:p-12">
          <h2 className="font-serif text-2xl sm:text-3xl">
            Discover Something Beautiful
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-luxury-muted">
            Explore our collection of elegant pieces
            and find something special for yourself.
          </p>

          <Link
            to="/shop"
            className="mt-7 inline-flex items-center gap-3 bg-luxury-gold px-8 py-4 text-xs font-semibold uppercase tracking-widest text-luxury-bg transition hover:bg-luxury-goldLight"
          >
            Shop Collection
            <ArrowRight size={16} />
          </Link>
        </div>

      </div>
    </main>
  );
}
