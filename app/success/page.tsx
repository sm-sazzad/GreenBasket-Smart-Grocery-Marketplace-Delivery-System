import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, ArrowRight, ShoppingBag } from "lucide-react";
import { stripe } from "@/lib/stripe";
import { API_URL } from "@/lib/api";
import { tokenAccessServer } from "@/lib/token-access-server";

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;

  if (!session_id) {
    redirect("/");
  }

  const session = await stripe.checkout.sessions.retrieve(session_id);

  if (session.status === "open") {
    redirect("/dashboard/cart");
  }

  // Ask backend server to verify payment directly with Stripe & save order
  try {
    const jwtToken = await tokenAccessServer();
    await fetch(`${API_URL}/orders/verify-stripe`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authorization: `Bearer ${jwtToken}`,
      },
      body: JSON.stringify({ sessionId: session_id }),
      cache: "no-store",
    });
  } catch (err) {
    console.error("Verify Stripe order failed:", err);
  }

  const amountPaid = session.amount_total ? session.amount_total / 100 : 0;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF7F0] px-4 py-12 text-[#003B2F]">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-[#003B2F]/10 bg-white shadow-[0_25px_60px_rgba(0,59,47,0.1)]">
        <div className="flex flex-col items-center bg-[#003B2F] px-6 py-10 text-center text-white">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#A6E22E] text-[#003B2F]">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.2em] text-[#A6E22E]">
            PAYMENT SUCCESSFUL
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
            Thank You for Your Order!
          </h1>
          <p className="mt-2 text-sm text-white/75">
            Your payment is verified and your groceries are being prepared.
          </p>
        </div>

        <div className="space-y-5 p-8">
          <div className="space-y-2.5 rounded-2xl bg-[#FAF7F0] p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-[#003B2F]/60">Transaction ID</span>
              <span className="font-mono font-bold">
                {session_id.slice(0, 18)}…
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#003B2F]/60">Amount Paid</span>
              <span className="font-extrabold text-[#2FA84F]">
                ৳{amountPaid}
              </span>
            </div>
            {session.customer_details?.email && (
              <div className="flex justify-between">
                <span className="text-[#003B2F]/60">Email</span>
                <span className="font-semibold">
                  {session.customer_details.email}
                </span>
              </div>
            )}
            {session.metadata?.deliveryAddress && (
              <div className="flex justify-between gap-4">
                <span className="shrink-0 text-[#003B2F]/60">Deliver To</span>
                <span className="text-right font-semibold">
                  {session.metadata.deliveryAddress}
                </span>
              </div>
            )}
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
