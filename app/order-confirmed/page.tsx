import Link from "next/link";
import { CheckCircle2, ArrowRight, ShoppingBag, Truck } from "lucide-react";

export default async function OrderConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ orderNumber?: string; total?: string }>;
}) {
  const { orderNumber, total } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF7F0] px-4 py-12 text-[#003B2F]">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-[#003B2F]/10 bg-white shadow-[0_25px_60px_rgba(0,59,47,0.1)]">
        <div className="flex flex-col items-center bg-[#003B2F] px-6 py-10 text-center text-white">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#A6E22E] text-[#003B2F]">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.2em] text-[#A6E22E]">
            ORDER CONFIRMED
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
            Thank You for Your Order!
          </h1>
          <p className="mt-2 text-sm text-white/75">
            Your Cash on Delivery order has been received and saved.
          </p>
        </div>

        <div className="space-y-5 p-8">
          <div className="space-y-2.5 rounded-2xl bg-[#FAF7F0] p-4 text-sm">
            {orderNumber && (
              <div className="flex justify-between">
                <span className="text-[#003B2F]/60">Order Number</span>
                <span className="font-mono font-bold">{orderNumber}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#003B2F]/60">Payment Method</span>
              <span className="inline-flex items-center gap-1 font-bold text-[#003B2F]">
                <Truck className="h-3.5 w-3.5 text-[#2FA84F]" />
                Cash on Delivery
              </span>
            </div>
            {total && (
              <div className="flex justify-between">
                <span className="text-[#003B2F]/60">Total Payable</span>
                <span className="font-extrabold text-[#2FA84F]">৳{total}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#003B2F]/60">Payment Status</span>
              <span className="font-bold text-amber-600">Unpaid</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link
              href="/dashboard/my-orders"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#A6E22E] text-sm font-bold text-[#003B2F] transition hover:bg-[#95cf24]"
            >
              <ShoppingBag className="h-4 w-4" />
              My Orders
            </Link>
            <Link
              href="/shop"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#003B2F] text-sm font-bold text-white transition hover:bg-[#00503f]"
            >
              Continue Shopping
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
