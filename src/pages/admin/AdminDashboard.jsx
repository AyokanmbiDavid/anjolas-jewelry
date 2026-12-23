
import { ShoppingBag, Package, Users, Wallet, ArrowUpRight } from "lucide-react";

const stats = [
  { title: "Total Sales", value: "₦0", icon: Wallet, note: "Sales overview" },
  { title: "Total Orders", value: "0", icon: ShoppingBag, note: "All orders" },
  { title: "Products", value: "0", icon: Package, note: "Products listed" },
  { title: "Customers", value: "0", icon: Users, note: "Registered customers" },
];

export default function AdminDashboard() {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[3px] text-luxury-gold">Store Overview</p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl">Dashboard</h1>
        <p className="mt-2 text-sm text-luxury-muted">Welcome to Anjola's Jewelry administration.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ title, value, icon: Icon, note }) => (
          <div key={title} className="border border-luxury-gold/20 bg-luxury-surface p-5 transition hover:border-luxury-gold/50">
            <div className="flex items-center justify-between">
              <p className="text-sm text-luxury-muted">{title}</p>
              <Icon size={21} className="text-luxury-gold" />
            </div>
            <p className="mt-5 text-3xl font-semibold">{value}</p>
            <p className="mt-2 text-xs text-luxury-muted">{note}</p>
          </div>
        ))}
      </div>

      <div className="border border-luxury-gold/20 bg-luxury-surface p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl">Recent Orders</h2>
          <ArrowUpRight size={20} className="text-luxury-gold" />
        </div>

        <div className="py-12 text-center">
          <ShoppingBag size={36} className="mx-auto text-luxury-gold" />
          <p className="mt-4 text-sm">No orders to display yet.</p>
          <p className="mt-2 text-xs text-luxury-muted">
            New customer orders will appear here when order storage is connected.
          </p>
        </div>
      </div>
    </div>
  );
}
