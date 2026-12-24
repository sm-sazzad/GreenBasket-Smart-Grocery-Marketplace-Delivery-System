"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ShoppingBasket,
  LayoutDashboard,
  Store,
  PlusCircle,
  ClipboardList,
  ShoppingCart,
  Heart,
  Users,
  Receipt,
  User,
  LogOut,
  Menu,
  X,
  ArrowLeft,
  Home,
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

type DashboardUser = {
  name: string;
  email: string;
  role: string;
  image?: string | null;
};

type NavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
};

function getNavItems(role: string): NavItem[] {
  if (role === "Admin") {
    return [
      { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
      { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
      { label: "Manage Managers", href: "/dashboard/admin/managers", icon: Store },
      { label: "Transactions", href: "/dashboard/admin/transactions", icon: Receipt },
      { label: "Profile", href: "/dashboard/profile", icon: User },
    ];
  }

  if (role === "Store Manager") {
    return [
      { label: "Overview", href: "/dashboard/manager", icon: LayoutDashboard },
      { label: "My Store", href: "/dashboard/manager/my-store", icon: Store },
      { label: "Add Product", href: "/dashboard/manager/add-product", icon: PlusCircle },
      { label: "Manage Orders", href: "/dashboard/manager/orders", icon: ClipboardList },
      { label: "Profile", href: "/dashboard/profile", icon: User },
    ];
  }

  return [
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
    { label: "My Cart", href: "/dashboard/cart", icon: ShoppingCart },
    { label: "Wishlist", href: "/dashboard/wishlist", icon: Heart },
    { label: "My Orders", href: "/dashboard/my-orders", icon: ClipboardList },
    { label: "Profile", href: "/dashboard/profile", icon: User },
  ];
}

export default function DashboardShell({
  user,
  children,
}: {
  user: DashboardUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  // স্ক্রিন বড় (lg: 1024px+) হলে মোবাইল ড্যাশবোর্ড সাইডবার অটোমেটিক বন্ধ হবে
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const displayRole = user.role === "Normal User" ? "Customer" : user.role;
  const navItems = getNavItems(displayRole);

  const handleLogout = async () => {
    setLogoutModalOpen(false);
    await signOut();
    toast.success("Logged out successfully.");
    router.push("/");
    router.refresh();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#003B2F] text-white">
      {/* Brand */}
      <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A6E22E] text-[#003B2F]">
            <ShoppingBasket className="h-5 w-5" strokeWidth={2.4} />
          </span>
          <span className="text-lg font-extrabold tracking-tight">
            Green<span className="text-[#A6E22E]">Basket</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Nav links */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-6">
        <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A6E22E]/80">
          {displayRole} Panel
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                active
                  ? "bg-[#A6E22E] text-[#003B2F] shadow-[0_8px_20px_rgba(166,226,46,0.2)]"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom user card */}
      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-2xl bg-white/5 p-3">
          <Avatar className="h-10 w-10 ring-2 ring-[#A6E22E]">
            <AvatarImage src={user.image || undefined} alt={user.name} />
            <AvatarFallback className="bg-[#A6E22E] font-bold text-[#003B2F]">
              {user.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{user.name}</p>
            <p className="truncate text-xs text-[#A6E22E]">{displayRole}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Link
            href="/stores"
            className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 py-2 text-xs font-semibold text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <Store className="h-3.5 w-3.5" />
            Stores
          </Link>
          <button
            type="button"
            onClick={() => setLogoutModalOpen(true)}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-red-400/30 bg-red-500/10 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-[#FAF7F0] text-[#003B2F]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block xl:w-72">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-72">{sidebarContent}</aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#003B2F]/10 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="rounded-xl text-[#003B2F] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#2FA84F]">
                Dashboard
              </p>
              <p className="text-sm font-bold text-[#003B2F]">
                Welcome, {user.name}
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="hidden items-center gap-1.5 rounded-full border border-[#003B2F]/15 bg-[#FAF7F0] px-4 py-1.5 text-xs font-bold text-[#003B2F] transition hover:border-[#2FA84F] sm:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Storefront
          </Link>

          <Link
            href="/"
            aria-label="Go Home"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#003B2F]/15 bg-[#FAF7F0] text-[#003B2F] transition hover:border-[#2FA84F] sm:hidden"
          >
            <Home className="h-4 w-4" />
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Logout Confirmation Modal */}
      {logoutModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setLogoutModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-6 text-[#003B2F] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                  <LogOut className="h-5 w-5" />
                </span>
                <h2 className="text-lg font-extrabold">Confirm Logout</h2>
              </div>
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                aria-label="Close modal"
                className="rounded-full p-1 text-[#003B2F]/60 hover:bg-[#FAF7F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3 text-sm text-[#003B2F]/70">
              Are you sure you want to log out of your GreenBasket account?
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setLogoutModalOpen(false)}
                className="rounded-full border-[#003B2F]/20 px-5 font-bold"
              >
                Cancel
              </Button>
              <Button
                onClick={handleLogout}
                className="rounded-full bg-red-600 px-5 font-bold text-white hover:bg-red-700"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
