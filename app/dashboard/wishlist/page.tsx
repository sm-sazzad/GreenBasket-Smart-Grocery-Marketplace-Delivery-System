"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Heart, Trash2, ShoppingCart, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/components/CartProvider";
import { tokenAccessClient } from "@/lib/token-access-client";
import { API_URL } from "@/lib/api";

type FavoriteItem = {
  _id: string;
  productId: string;
  name: string;
  image: string;
  storeName: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  managerEmail?: string;
};

export default function WishlistPage() {
  const { data: session } = useSession();
  const { addToCart } = useCart();
  const [items, setItems] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const email = session?.user?.email;
    if (!email) return;

    tokenAccessClient()
      .then((jwtToken) =>
        fetch(`${API_URL}/favorites?email=${encodeURIComponent(email)}`, {
          headers: { authorization: `Bearer ${jwtToken}` },
        })
      )
      .then((res) => res.json())
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [session?.user?.email]);

  const handleRemove = async (id: string, name: string) => {
    try {
      const jwtToken = await tokenAccessClient();
      const res = await fetch(`${API_URL}/favorites/${id}`, {
        method: "DELETE",
        headers: { authorization: `Bearer ${jwtToken}` },
      });
      if (!res.ok) throw new Error("Failed");

      setItems((prev) => prev.filter((item) => item._id !== id));
      toast.success(`${name} removed from wishlist.`);
    } catch {
      toast.error("Could not remove item.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
          SAVED ITEMS
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          My Wishlist
        </h1>
        <p className="mt-1 text-sm text-[#003B2F]/65">
          Your favorite groceries saved for quick access and reordering.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-72 animate-pulse rounded-3xl bg-[#003B2F]/10"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF7F0] text-[#003B2F]/40">
              <Heart className="h-7 w-7" />
            </span>
            <h2 className="mt-4 text-lg font-extrabold">
              Your wishlist is empty
            </h2>
            <p className="mt-1 text-sm text-[#003B2F]/60">
              Tap the heart icon on any product to save it here.
            </p>
            <Button
              nativeButton={false}
              className="mt-5 rounded-full bg-[#A6E22E] px-6 font-bold text-[#003B2F] hover:bg-[#95cf24]"
              render={<Link href="/shop" />}
            >
              Browse Shop <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card
              key={item._id}
              className="gap-0 overflow-hidden rounded-3xl border-[#003B2F]/10 bg-white py-0 shadow-sm"
            >
              <Link href={`/products/${item.productId}`} className="block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-44 w-full object-cover"
                />
              </Link>
              <CardContent className="p-5">
                <p className="text-xs font-bold text-[#2FA84F]">
                  {item.storeName}
                </p>
                <Link
                  href={`/products/${item.productId}`}
                  className="mt-0.5 block truncate text-base font-extrabold hover:text-[#2FA84F]"
                >
                  {item.name}
                </Link>
                <p className="mt-1 text-lg font-black text-[#003B2F]">
                  ৳{item.discountPrice ?? item.price}
                  <span className="ml-1 text-xs font-semibold text-[#003B2F]/55">
                    / {item.unit}
                  </span>
                </p>

                <div className="mt-4 flex gap-2">
                  <Button
                    size="sm"
                    onClick={() =>
                      addToCart({
                        _id: item.productId,
                        name: item.name,
                        image: item.image,
                        storeName: item.storeName,
                        unit: item.unit,
                        price: item.price,
                        discountPrice: item.discountPrice,
                        managerEmail: item.managerEmail,
                      })
                    }
                    className="flex-1 rounded-full bg-[#003B2F] font-bold text-white hover:bg-[#00503f]"
                  >
                    <ShoppingCart className="mr-1.5 h-3.5 w-3.5" />
                    Add to Cart
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => handleRemove(item._id, item.name)}
                    aria-label="Remove from wishlist"
                    className="rounded-full border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
