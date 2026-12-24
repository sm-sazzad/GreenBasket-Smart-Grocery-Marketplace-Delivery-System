"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { signOut, useSession } from "@/lib/auth-client";
import { useCart } from "@/components/CartProvider";
import ThemeToggle from "@/components/ThemeToggle";
import { motion } from "framer-motion";
import {
  ShoppingBasket,
  Menu,
  ChevronDown,
  LayoutDashboard,
  ClipboardList,
  User,
  LogOut,
} from "lucide-react";

/* shadcn/ui components */
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";

type NavbarUser = {
  name: string;
  role: string; // "Customer" | "Store Manager" | "Admin"
  avatar?: string;
} | null;

const baseLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Stores", href: "/stores" },
  { label: "Deals", href: "/deals" },
  { label: "About", href: "/about" },
];

export default function Navbar({
  user = null,
  cartCount,
  onLogout,
}: {
  user?: NavbarUser;
  cartCount?: number;
  onLogout?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const { cartCount: liveCartCount } = useCart();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  // স্ক্রিন বড় (lg: 1024px+) হলে মোবাইল সাইডবার অটোমেটিক বন্ধ হবে
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSheetOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const displayCartCount = cartCount ?? liveCartCount;

  const rawRole =
    (session?.user as { role?: string } | undefined)?.role || "Customer";
  const displayRole = rawRole === "Normal User" ? "Customer" : rawRole;

  const activeUser: NavbarUser = session?.user
    ? {
        name: session.user.name,
        role: displayRole,
        avatar: session.user.image || undefined,
      }
    : user;

  const links = activeUser
    ? [...baseLinks, { label: "Dashboard", href: "/dashboard" }]
    : baseLinks;

  const handleLogout = async () => {
    setLogoutModalOpen(false);
    if (onLogout) {
      onLogout();
    } else {
      await signOut();
      toast.success("Logged out successfully.");
      router.push("/");
      router.refresh();
    }
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#003B2F] text-white shadow-[0_10px_40px_rgba(0,59,47,0.35)]">
      <div className="mx-auto flex h-16 max-w-360 items-center justify-between gap-2 px-3 sm:h-18 sm:gap-4 sm:px-6 lg:px-10">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#A6E22E] text-[#003B2F] sm:h-10 sm:w-10">
            <ShoppingBasket className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.4} />
          </span>
          <span className="text-base font-extrabold tracking-tight sm:text-xl">
            Green<span className="text-[#A6E22E]">Basket</span>
          </span>
        </Link>

        {/* Desktop links */}
        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative rounded-full px-2.5 py-2 text-sm font-medium transition-colors xl:px-4 xl:text-[15px] ${
                isActive(link.href)
                  ? "text-[#A6E22E]"
                  : "text-white/85 hover:text-white"
              }`}
            >
              {link.label}
              {isActive(link.href) && (
                <motion.span
                  layoutId="nav-underline"
                  className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-[#A6E22E]"
                />
              )}
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <ThemeToggle />

          {/* Basket with shadcn Badge count */}
          <Button
            nativeButton={false}
            variant="outline"
            aria-label="Open Basket"
            className="relative h-8 w-8 rounded-full border-white/25 bg-transparent p-0 text-white hover:border-[#A6E22E] hover:bg-transparent hover:text-[#A6E22E] sm:h-10 sm:w-auto sm:px-4"
            render={<Link href="/dashboard/cart" />}
          >
            <ShoppingBasket className="h-4 w-4" />
            <span className="hidden sm:inline">Basket</span>
            {displayCartCount > 0 && (
              <Badge className="absolute -right-2 -top-2 h-5 min-w-5 justify-center rounded-full border-0 bg-red-500 px-1 text-[11px] font-bold text-white hover:bg-red-500">
                {displayCartCount}
              </Badge>
            )}
          </Button>

          {activeUser ? (
            /* Logged in: shadcn Avatar + DropdownMenu */
            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    className="hidden h-auto rounded-full py-1 pl-1 pr-2 text-white hover:bg-white/10 hover:text-white lg:flex"
                  />
                }
              >
                <Avatar className="h-9 w-9 ring-2 ring-[#A6E22E]">
                  <AvatarImage src={activeUser.avatar} alt={activeUser.name} />
                  <AvatarFallback className="bg-[#A6E22E] font-bold text-[#003B2F]">
                    {activeUser.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden text-left leading-tight xl:block">
                  <span className="block text-sm font-semibold">
                    {activeUser.name}
                  </span>
                  <span className="block text-xs text-[#A6E22E]">
                    {activeUser.role}
                  </span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>
                    {activeUser.name}
                    <span className="block text-xs font-normal text-muted-foreground">
                      {activeUser.role}
                    </span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href="/dashboard" />}>
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem
                  render={
                    <Link
                      href={
                        activeUser.role === "Admin"
                          ? "/dashboard/admin/users"
                          : activeUser.role === "Store Manager"
                            ? "/dashboard/manager/orders"
                            : "/dashboard/my-orders"
                      }
                    />
                  }
                >
                  <ClipboardList className="mr-2 h-4 w-4" />
                  {activeUser.role === "Admin"
                    ? "Manage Users"
                    : activeUser.role === "Store Manager"
                      ? "Manage Orders"
                      : "My Orders"}
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/dashboard/profile" />}>
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    setMenuOpen(false);
                    setLogoutModalOpen(true);
                  }}
                  className="text-red-600 focus:text-red-600"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            /* Logged out: Login / Register beside Basket */
            <>
              <Button
                nativeButton={false}
                variant="ghost"
                className="hidden rounded-full text-white hover:bg-white/10 hover:text-white sm:inline-flex"
                render={<Link href="/login" />}
              >
                Login
              </Button>
              <Button
                nativeButton={false}
                className="hidden rounded-full bg-[#A6E22E] font-semibold text-[#003B2F] hover:bg-[#95cf24] sm:inline-flex"
                render={<Link href="/register" />}
              >
                Register
              </Button>
            </>
          )}

          {/* Mobile menu: shadcn Sheet */}
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 rounded-full text-white hover:bg-white/10 hover:text-white lg:hidden"
                  aria-label="Open menu"
                />
              }
            >
              <Menu className="h-6 w-6" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex h-full w-75 flex-col bg-[#003B2F] text-white"
            >
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2.5 text-white">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A6E22E] text-[#003B2F]">
                    <ShoppingBasket className="h-5 w-5" strokeWidth={2.4} />
                  </span>
                  <span>
                    Green<span className="text-[#A6E22E]">Basket</span>
                  </span>
                </SheetTitle>
              </SheetHeader>

              <nav className="mt-6 flex-1 space-y-1 overflow-y-auto px-1">
                {links.map((link) => (
                  <SheetClose
                    key={link.href}
                    nativeButton={false}
                    render={
                      <Link
                        href={link.href}
                        className={`block rounded-xl px-4 py-2.5 font-medium ${
                          isActive(link.href)
                            ? "bg-white/10 text-[#A6E22E]"
                            : "text-white/85 hover:bg-white/5"
                        }`}
                      />
                    }
                  >
                    {link.label}
                  </SheetClose>
                ))}
              </nav>

              <div className="mt-auto border-t border-white/15 pt-4 pb-2">
                {activeUser ? (
                  <div className="space-y-3 px-1">
                    <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
                      <Avatar className="h-10 w-10 ring-2 ring-[#A6E22E]">
                        <AvatarImage
                          src={activeUser.avatar}
                          alt={activeUser.name}
                        />
                        <AvatarFallback className="bg-[#A6E22E] font-bold text-[#003B2F]">
                          {activeUser.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 leading-tight">
                        <p className="truncate font-semibold">
                          {activeUser.name}
                        </p>
                        <p className="text-xs text-[#A6E22E]">
                          {activeUser.role}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <SheetClose
                        nativeButton={false}
                        render={
                          <Link
                            href="/"
                            className="flex items-center justify-center gap-1.5 rounded-xl border border-white/20 py-2.5 text-xs font-bold text-white/90 transition hover:bg-white/10"
                          />
                        }
                      >
                        Home
                      </SheetClose>
                      <button
                        type="button"
                        onClick={() => {
                          setSheetOpen(false);
                          setLogoutModalOpen(true);
                        }}
                        className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-red-400/30 bg-red-500/10 py-2.5 text-xs font-bold text-red-300 transition hover:bg-red-500/20"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Logout
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-3 px-1">
                    <Button
                      nativeButton={false}
                      variant="outline"
                      className="flex-1 rounded-full border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
                      render={<Link href="/login" />}
                    >
                      Login
                    </Button>
                    <Button
                      nativeButton={false}
                      className="flex-1 rounded-full bg-[#A6E22E] font-semibold text-[#003B2F] hover:bg-[#95cf24]"
                      render={<Link href="/register" />}
                    >
                      Register
                    </Button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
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
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                <LogOut className="h-5 w-5" />
              </span>
              <h2 className="text-lg font-extrabold">Confirm Logout</h2>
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
    </header>
  );
}
