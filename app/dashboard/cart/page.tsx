"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShoppingBasket,
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  Store,
  ShieldAlert,
  LayoutDashboard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/components/CartProvider";
import { useSession } from "@/lib/auth-client";

export default function MyCartPage() {
  const { data: session } = useSession();
  const { cartItems, cartCount, updateQuantity, removeItem } = useCart();

  const role =
    (session?.user as { role?: string } | undefined)?.role || "Normal User";
  const isRestricted = role === "Admin" || role === "Store Manager";
  const ownDashboard =
    role === "Admin" ? "/dashboard/admin" : "/dashboard/manager";

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const deliveryCharge = subtotal === 0 || subtotal >= 1000 ? 0 : 60;
  const totalAmount = subtotal + deliveryCharge;

  if (isRestricted) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <Card className="gap-0 overflow-hidden rounded-3xl border-[#003B2F]/10 bg-white py-0 shadow-sm">
          <div className="flex flex-col items-center bg-[#003B2F] px-6 py-10 text-center text-white">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#A6E22E] text-[#003B2F] shadow-lg">
              <ShieldAlert className="h-8 w-8" />
            </span>
            <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.2em] text-[#A6E22E]">
              CUSTOMER FEATURE ONLY
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Shopping Basket Unavailable
            </h1>
          </div>

          <CardContent className="p-8 text-center">
            <p className="mx-auto max-w-md text-sm leading-relaxed text-[#003B2F]/75">
              You are signed in as{" "}
              <span className="font-bold text-[#003B2F]">{role}</span>. The
              shopping basket and ordering features are only available for{" "}
              <span className="font-bold text-[#2FA84F]">Customer</span>{" "}
              accounts.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Button
                nativeButton={false}
                className="h-11 rounded-full bg-[#A6E22E] px-6 font-bold text-[#003B2F] hover:bg-[#95cf24]"
                render={<Link href={ownDashboard} />}
              >
                <LayoutDashboard className="mr-1.5 h-4 w-4" />
                Go to {role} Dashboard
              </Button>
              <Button
                nativeButton={false}
                variant="outline"
                className="h-11 rounded-full border-[#003B2F]/20 px-6 font-bold text-[#003B2F] hover:bg-[#FAF7F0]"
                render={<Link href="/shop" />}
              >
                Browse Shop
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
          MY BASKET
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Shopping Cart ({cartCount} {cartCount === 1 ? "item" : "items"})
        </h1>
        <p className="mt-1 text-sm text-[#003B2F]/65">
          Review your selected groceries before proceeding to checkout.
        </p>
      </div>

      {cartItems.length === 0 ? (
        <Card className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FAF7F0] text-[#003B2F]/45">
              <ShoppingBasket className="h-8 w-8" />
            </span>
            <h2 className="mt-4 text-xl font-bold">Your basket is empty</h2>
            <p className="mt-1 max-w-sm text-sm text-[#003B2F]/60">
              Looks like you haven&apos;t added any fresh groceries yet. Explore
              our shop to fill your basket!
            </p>
            <Button
              nativeButton={false}
              className="mt-6 rounded-full bg-[#A6E22E] px-7 font-bold text-[#003B2F] hover:bg-[#95cf24]"
              render={<Link href="/shop" />}
            >
              Browse Shop
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Cart Items */}
          <div className="space-y-4 xl:col-span-8">
            {cartItems.map((item, i) => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: i * 0.04 }}
              >
                <Card className="gap-0 overflow-hidden rounded-3xl border-[#003B2F]/10 bg-white py-0 shadow-sm">
                  <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-20 w-20 shrink-0 rounded-2xl object-cover"
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.productId}`}
                          className="block truncate text-base font-bold hover:text-[#2FA84F]"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-[#003B2F]/60">
                          <Store className="h-3.5 w-3.5" />
                          <Link
                            href={`/stores/${encodeURIComponent(item.storeName)}`}
                            className="hover:text-[#2FA84F]"
                          >
                            {item.storeName}
                          </Link>
                          <span>·</span>
                          <span>{item.unit}</span>
                        </p>
                        <p className="mt-1.5 text-sm font-extrabold text-[#2FA84F]">
                          ৳{item.price} each
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      {/* Quantity Controls */}
                      <div className="flex items-center rounded-full border border-[#003B2F]/15 bg-[#FAF7F0] p-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item._id, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          aria-label="Decrease quantity"
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#003B2F] shadow-xs hover:bg-[#A6E22E]/30 disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm font-extrabold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item._id, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#003B2F] shadow-xs hover:bg-[#A6E22E]/30"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="w-20 text-right text-base font-black text-[#003B2F]">
                        ৳{item.price * item.quantity}
                      </p>

                      <button
                        type="button"
                        onClick={() => removeItem(item._id)}
                        aria-label="Remove item"
                        className="flex h-9 w-9 items-center justify-center rounded-full text-red-500 transition hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Cart Summary */}
          <div className="xl:col-span-4">
            <Card className="sticky top-24 rounded-3xl border-[#003B2F]/10 bg-[#003B2F] text-white shadow-lg">
              <CardContent className="p-6">
                <h2 className="text-xl font-extrabold">Order Summary</h2>

                <div className="mt-5 space-y-3 border-b border-white/15 pb-5 text-sm">
                  <div className="flex justify-between text-white/80">
                    <span>Total Items</span>
                    <span className="font-bold text-white">{cartCount}</span>
                  </div>
                  <div className="flex justify-between text-white/80">
                    <span>Subtotal</span>
                    <span className="font-bold text-white">৳{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-white/80">
                    <span>Delivery Charge</span>
                    <span className="font-bold text-[#A6E22E]">
                      {deliveryCharge === 0 ? "FREE" : `৳${deliveryCharge}`}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-baseline justify-between">
                  <span className="text-base font-bold">Total Payable</span>
                  <span className="text-3xl font-black text-[#A6E22E]">
                    ৳{totalAmount}
                  </span>
                </div>

                {subtotal < 1000 && (
                  <p className="mt-2 text-xs text-white/65">
                    Add ৳{1000 - subtotal} more to unlock free delivery!
                  </p>
                )}
                <Button
                  nativeButton={false}
                  size="lg"
                  className="mt-6 h-12 w-full rounded-full bg-[#A6E22E] font-bold text-[#003B2F] hover:bg-[#95cf24]"
                  render={<Link href="/dashboard/checkout" />}
                >
                  Proceed to Checkout
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
