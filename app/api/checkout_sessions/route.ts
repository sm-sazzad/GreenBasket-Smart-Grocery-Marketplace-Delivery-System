import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { MongoClient, ObjectId } from "mongodb";
import { stripe } from "@/lib/stripe";
import { auth } from "@/lib/auth";

const client = new MongoClient(process.env.MONGODB_URI!);
const db = client.db("greenbasket");

type CartItem = {
  productId?: string;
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

    // Require login before starting Stripe checkout
    if (!userSession?.user?.email) {
      return NextResponse.json(
        { error: "Please login first to checkout." },
        { status: 401 }
      );
    }

    const { items, deliveryInfo, couponCode } = (await req.json()) as {
      items: CartItem[];
      deliveryInfo?: DeliveryInfo;
      couponCode?: string | null;
    };

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    // Look up REAL product prices from MongoDB (never trust client prices!)
    const productsCol = db.collection("products");
    const verifiedItems: {
      name: string;
      image?: string;
      unitPrice: number;
      quantity: number;
    }[] = [];

    for (const item of items) {
      if (!item.productId || !ObjectId.isValid(item.productId)) {
        return NextResponse.json(
          { error: "Invalid product in cart." },
          { status: 400 }
        );
      }
      const dbProduct = await productsCol.findOne({
        _id: new ObjectId(item.productId),
      });
      if (!dbProduct) {
        return NextResponse.json(
          { error: `Product not found: ${item.name}` },
          { status: 404 }
        );
      }
      const qty = Math.max(1, Math.floor(Number(item.quantity || 1)));
      if (dbProduct.stock < qty) {
        return NextResponse.json(
          { error: `Insufficient stock for ${dbProduct.name}.` },
          { status: 400 }
        );
      }
      const realPrice = Number(dbProduct.discountPrice ?? dbProduct.price);
      verifiedItems.push({
        name: dbProduct.name,
        image: dbProduct.image,
        unitPrice: realPrice,
        quantity: qty,
      });
    }

    const subtotal = verifiedItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );

    // Server-side coupon calculation
    const code = (couponCode || "").trim().toUpperCase();
    const couponDiscount =
      code === "FRESH10"
        ? Math.round(subtotal * 0.1)
        : code === "SAVE50"
          ? Math.min(50, subtotal)
          : 0;
    const deliveryCharge = subtotal >= 1000 ? 0 : 60;
    const finalTotal = Math.max(0, subtotal + deliveryCharge - couponDiscount);

    // Build Stripe line_items (single verified total line if coupon applied)
    const line_items =
      couponDiscount > 0
        ? [
            {
              price_data: {
                currency: "bdt",
                product_data: {
                  name: `GreenBasket Order (${verifiedItems.length} items, ${code} applied)`,
                  images: [],
                },
                unit_amount: Math.round(finalTotal * 100),
              },
              quantity: 1,
            },
          ]
        : [
            ...verifiedItems.map((item) => ({
              price_data: {
                currency: "bdt",
                product_data: {
                  name: item.name,
                  images: item.image ? [item.image] : [],
                },
                unit_amount: Math.round(item.unitPrice * 100),
              },
              quantity: item.quantity,
            })),
            ...(deliveryCharge > 0
              ? [
                  {
                    price_data: {
                      currency: "bdt",
                      product_data: {
                        name: "Delivery Charge",
                        images: [],
                      },
                      unit_amount: deliveryCharge * 100,
                    },
                    quantity: 1,
                  },
                ]
              : []),
          ];

    const session = await stripe.checkout.sessions.create({
      line_items,
      mode: "payment",
      customer_email: userSession.user.email,
      metadata: {
        userEmail: userSession.user.email,
        customerName:
          deliveryInfo?.customerName || userSession.user.name || "",
        contactNumber: deliveryInfo?.contactNumber || "",
        deliveryAddress: deliveryInfo?.deliveryAddress || "",
        couponCode: couponDiscount > 0 ? code : "",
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
