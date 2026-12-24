"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  CreditCard,
  Truck,
  User,
  Phone,
  MapPin,
  ArrowLeft,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/components/CartProvider";
import { useSession } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import { tokenAccessClient } from "@/lib/token-access-client";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { cartItems, cartCount, clearCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const displayName = customerName || session?.user?.name || "";
  const [contactNumber, setContactNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [stripeLoading, setStripeLoading] = useState(false);
  const [codLoading, setCodLoading] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const isBusy = stripeLoading || codLoading;

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const deliveryCharge = subtotal === 0 || subtotal >= 1000 ? 0 : 60;
  const couponDiscount =
    appliedCoupon === "FRESH10"
      ? Math.round(subtotal * 0.1)
      : appliedCoupon === "SAVE50"
        ? Math.min(50, subtotal)
        : 0;
  const totalAmount = Math.max(0, subtotal + deliveryCharge - couponDiscount);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (code === "FRESH10" || code === "SAVE50") {
      setAppliedCoupon(code);
      toast.success(`Coupon "${code}" applied!`);
    } else {
      toast.error('Invalid coupon. Try "FRESH10" (10% off) or "SAVE50" (৳50 off).');
    }
  };

  const validateForm = () => {
    if (
      !displayName.trim() ||
      !contactNumber.trim() ||
      !deliveryAddress.trim()
    ) {
      toast.error(
        "Please fill in your name, contact number, and delivery address."
      );
      return false;
    }
    if (cartItems.length === 0) {
      toast.error("Your basket is empty.");
      return false;
    }
    return true;
  };

  // Pay dynamically with Stripe Hosted Checkout
  const handleStripeCheckout = async () => {
    if (!validateForm()) return;

    setStripeLoading(true);
    try {
      const res = await fetch("/api/checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cartItems,
          couponCode: appliedCoupon,
          deliveryInfo: {
            customerName: displayName.trim(),
            contactNumber: contactNumber.trim(),
            deliveryAddress: deliveryAddress.trim(),
          },
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Could not start Stripe checkout.");
      }

      window.location.href = data.url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Payment error.");
      setStripeLoading(false);
    }
  };

  const handleCashOnDelivery = async () => {
    if (!validateForm()) return;

    setCodLoading(true);
    try {
      const jwtToken = await tokenAccessClient();
      const res = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          customerEmail: session?.user?.email || "",
          customerName: displayName.trim(),
          contactNumber: contactNumber.trim(),
          deliveryAddress: deliveryAddress.trim(),
          items: cartItems,
          couponCode: appliedCoupon,
          subtotal,
          deliveryCharge,
          totalAmount,
          paymentMethod: "Cash on Delivery",
          paymentStatus: "Unpaid",
          transactionId: null,
          orderStatus: "pending",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to place order.");
      }

      await clearCart();
      toast.success("Order placed successfully!");
      router.push(
        `/order-confirmed?orderNumber=${encodeURIComponent(data.orderNumber)}&total=${totalAmount}`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to place order.");
      setCodLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/cart"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#003B2F]/70 hover:text-[#2FA84F]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Cart
        </Link>
        <p className="mt-3 text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
          CHECKOUT
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Delivery & Payment
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        {/* Left: Delivery Address Form */}
        <div className="space-y-5 xl:col-span-7">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
              Customer Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#003B2F]/45" />
              <Input
                value={displayName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your full name"
                className="h-12 rounded-2xl border-[#003B2F]/15 bg-white pl-11 shadow-[0_2px_10px_rgba(0,59,47,0.03)]"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
              Contact Number
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#003B2F]/45" />
              <Input
                type="tel"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                placeholder="017XX-XXXXXX"
                className="h-12 rounded-2xl border-[#003B2F]/15 bg-white pl-11 shadow-[0_2px_10px_rgba(0,59,47,0.03)]"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
              Delivery Address
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-[#003B2F]/45" />
              <textarea
                rows={4}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="House, Road, Area, City..."
                className="w-full rounded-2xl border border-[#003B2F]/15 bg-white p-3.5 pl-11 text-sm shadow-[0_2px_10px_rgba(0,59,47,0.03)] outline-none focus:ring-2 focus:ring-[#2FA84F]"
                required
              />
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-[#003B2F]/65">
            <ShieldCheck className="h-4 w-4 text-[#2FA84F]" />
            Payments are securely processed through Stripe Hosted Checkout.
          </div>
        </div>

        {/* Right: Order Summary & Payment Buttons */}
        <div className="xl:col-span-5">
          <Card className="rounded-3xl border-[#003B2F]/10 bg-[#003B2F] text-white shadow-lg">
            <CardContent className="p-6">
              <h2 className="text-xl font-extrabold">
                Order Summary ({cartCount})
              </h2>

              <div className="mt-4 max-h-56 space-y-3 overflow-y-auto border-b border-white/15 pb-4 pr-1">
                {cartItems.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-10 w-10 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{item.name}</p>
                        <p className="text-xs text-white/60">
                          {item.quantity} × ৳{item.price}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-bold text-[#A6E22E]">
                      ৳{item.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon / Promo Code */}
              <div className="mt-4 flex gap-2 border-b border-white/15 pb-4">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Promo code (FRESH10)"
                  className="h-10 flex-1 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-bold uppercase text-white placeholder:normal-case placeholder:text-white/50 outline-none focus:border-[#A6E22E]"
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={handleApplyCoupon}
                  className="h-10 rounded-full bg-white px-4 text-xs font-bold text-[#003B2F] hover:bg-[#A6E22E]"
                >
                  Apply
                </Button>
              </div>

              <div className="mt-4 space-y-2 border-b border-white/15 pb-4 text-sm">
                <div className="flex justify-between text-white/80">
                  <span>Subtotal</span>
                  <span className="font-bold text-white">৳{subtotal}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-[#A6E22E]">
                    <span>Coupon ({appliedCoupon})</span>
                    <span className="font-bold">-৳{couponDiscount}</span>
                  </div>
                )}
                <div className="flex justify-between text-white/80">
                  <span>Delivery Charge</span>
                  <span className="font-bold text-[#A6E22E]">
                    {deliveryCharge === 0 ? "FREE" : `৳${deliveryCharge}`}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-base font-bold">Total Payable</span>
                <span className="text-3xl font-black text-[#A6E22E]">
                  ৳{totalAmount}
                </span>
              </div>

              <div className="mt-6 space-y-3">
                <Button
                  size="lg"
                  disabled={isBusy || cartItems.length === 0}
                  onClick={handleStripeCheckout}
                  className="h-12 w-full rounded-full bg-[#A6E22E] font-bold text-[#003B2F] hover:bg-[#95cf24]"
                >
                  {stripeLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Redirecting to Stripe...
                    </>
                  ) : (
                    <>
                      <CreditCard className="mr-2 h-4 w-4" />
                      Pay ৳{totalAmount} with Stripe
                    </>
                  )}
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  disabled={isBusy || cartItems.length === 0}
                  onClick={handleCashOnDelivery}
                  className="h-12 w-full rounded-full border-white/25 bg-transparent font-bold text-white hover:bg-white/10 hover:text-white"
                >
                  {codLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Placing Order...
                    </>
                  ) : (
                    <>
                      <Truck className="mr-2 h-4 w-4" />
                      Cash on Delivery
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
