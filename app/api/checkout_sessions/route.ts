import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import { auth } from "@/lib/auth";

type CartItem = {
  name: string;
  image?: string;
  price: number;
  quantity: number;
};

type DeliveryInfo = {
  customerName: string;
  contactNumber: string;
  deliveryAddress: string;
};

export async function POST(req: Request) {
  try {
    const headersList = await headers();
    const origin = headersList.get("origin") || "http://localhost:3000";
    const userSession = await auth.api.getSession({ headers: headersList });

    const { items, deliveryInfo } = (await req.json()) as {
      items: CartItem[];
      deliveryInfo?: DeliveryInfo;
    };

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    // Dynamic line_items: each product gets its own price, image & quantity
    const line_items = items.map((item) => ({
      price_data: {
        currency: "bdt",
        product_data: {
          name: item.name,
          images: item.image ? [item.image] : [],
        },
        unit_amount: Math.round(Number(item.price) * 100), // Stripe uses poisha (৳1 = 100)
      },
      quantity: Number(item.quantity),
    }));

    // Add delivery charge if subtotal is under ৳1,000
    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );
    if (subtotal < 1000) {
      line_items.push({
        price_data: {
          currency: "bdt",
          product_data: {
            name: "Delivery Charge",
            images: [],
          },
          unit_amount: 60 * 100,
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      line_items,
      mode: "payment",
      customer_email: userSession?.user?.email || undefined,
      metadata: {
        userEmail: userSession?.user?.email || "",
        customerName:
          deliveryInfo?.customerName || userSession?.user?.name || "",
        contactNumber: deliveryInfo?.contactNumber || "",
        deliveryAddress: deliveryInfo?.deliveryAddress || "",
      },
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cancel`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    const error = err instanceof Error ? err.message : "Stripe error occurred";
    return NextResponse.json({ error }, { status: 500 });
  }
}
