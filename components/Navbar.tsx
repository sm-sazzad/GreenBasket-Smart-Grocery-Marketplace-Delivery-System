"use client";

import { useState } from "react";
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
import { Separator } from "@/components/ui/separator";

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

  const displayCartCount = cartCount ?? liveCartCount;

  const activeUser: NavbarUser = session?.user
    ? {
        name: session.user.name,
        role: (session.user as { role?: string }).role || "Customer",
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
      <div className="mx-auto flex h-18 max-w-360 items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A6E22E] text-[#003B2F]">
            <ShoppingBasket className="h-5 w-5" strokeWidth={2.4} />
          </span>
          <span className="text-xl font-extrabold tracking-tight">
            Green<span className="text-[#A6E22E]">Basket</span>
          </span>
        </Link>

        {/* Desktop links */}
        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative rounded-full px-4 py-2 text-[15px] font-medium transition-colors ${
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
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <ThemeToggle />

          {/* Basket with shadcn Badge count */}
          <Button
            nativeButton={false}
            variant="outline"
            className="relative rounded-full border-white/25 bg-transparent text-white hover:border-[#A6E22E] hover:bg-transparent hover:text-[#A6E22E]"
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
                    className="h-auto rounded-full py-1 pl-1 pr-2 text-white hover:bg-white/10 hover:text-white"
                  />
                }
              >
                <Avatar className="h-9 w-9 ring-2 ring-[#A6E22E]">
                  <AvatarImage src={activeUser.avatar} alt={activeUser.name} />
                  <AvatarFallback className="bg-[#A6E22E] font-bold text-[#003B2F]">
                    {activeUser.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden text-left leading-tight md:block">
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
                <DropdownMenuItem render={<Link href="/dashboard/my-orders" />}>
                  <ClipboardList className="mr-2 h-4 w-4" />
                  My Orders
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
                  className="rounded-full text-white hover:bg-white/10 hover:text-white lg:hidden"
                  aria-label="Open menu"
                />
              }
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-75 bg-[#003B2F] text-white">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2.5 text-white">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A6E22E] text-[#003B2F]">
                    <ShoppingBasket className="h-5 w-5" strokeWidth={2.4} />
                  </span>
                  Green<span className="-ml-2.5 text-[#A6E22E]">Basket</span>
                </SheetTitle>
              </SheetHeader>

              <nav className="mt-6 space-y-1 px-1">
                {links.map((link) => (
                  <SheetClose
                    key={link.href}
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

              <Separator className="my-5 bg-white/15" />

              {activeUser ? (
                <div className="flex items-center justify-between gap-3 px-1">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 ring-2 ring-[#A6E22E]">
                      <AvatarImage
                        src={activeUser.avatar}
                        alt={activeUser.name}
                      />
                      <AvatarFallback className="bg-[#A6E22E] font-bold text-[#003B2F]">
                        {activeUser.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="leading-tight">
                      <p className="font-semibold">{activeUser.name}</p>
                      <p className="text-xs text-[#A6E22E]">
                        {activeUser.role}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setSheetOpen(false);
                      setLogoutModalOpen(true);
                    }}
                    aria-label="Logout"
                    className="rounded-full text-red-400 hover:bg-white/10 hover:text-red-300"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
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
