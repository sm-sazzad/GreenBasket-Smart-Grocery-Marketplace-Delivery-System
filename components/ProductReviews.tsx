"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Star, Send, Heart } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { tokenAccessClient } from "@/lib/token-access-client";
import { API_URL } from "@/lib/api";

type Review = {
  _id: string;
  userName: string;
  userImage?: string;
  rating: number;
  comment: string;
  createdAt: string;
};

type ProductInfo = {
  _id: string;
  name: string;
  image: string;
  storeName: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  managerEmail?: string;
};

export default function ProductReviews({ product }: { product: ProductInfo }) {
  const { data: session } = useSession();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/reviews/${product._id}`)
      .then((res) => res.json())
      .then((data) => setReviews(Array.isArray(data) ? data : []))
      .catch(() => setReviews([]));
  }, [product._id]);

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
      .then((data) => {
        if (Array.isArray(data)) {
          const match = data.find((f) => f.productId === product._id);
          setSavedId(match ? match._id : null);
        }
      })
      .catch(() => setSavedId(null));
  }, [session?.user?.email, product._id]);

  const handleToggleWishlist = async () => {
    const email = session?.user?.email;
    if (!email) {
      toast.error("Please login first to save favorites.");
      return;
    }

    try {
      const jwtToken = await tokenAccessClient();
      if (savedId) {
        await fetch(`${API_URL}/favorites/${savedId}`, {
          method: "DELETE",
          headers: { authorization: `Bearer ${jwtToken}` },
        });
        setSavedId(null);
        toast.success("Removed from wishlist.");
      } else {
        const res = await fetch(`${API_URL}/favorites`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authorization: `Bearer ${jwtToken}`,
          },
          body: JSON.stringify({
            userEmail: email,
            productId: product._id,
            name: product.name,
            image: product.image,
            storeName: product.storeName,
            unit: product.unit,
            price: product.price,
            discountPrice: product.discountPrice ?? null,
            managerEmail: product.managerEmail || "",
          }),
        });
        const data = await res.json();
        setSavedId(data.insertedId || data._id || "saved");
        toast.success("Saved to your wishlist!");
      }
    } catch {
      toast.error("Could not update wishlist.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user?.email) {
      toast.error("Please login to submit a review.");
      return;
    }
    if (!comment.trim()) {
      toast.error("Please write a short comment.");
      return;
    }

    setSubmitting(true);
    try {
      const jwtToken = await tokenAccessClient();
      const res = await fetch(`${API_URL}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          productId: product._id,
          userName: session.user.name,
          userImage: session.user.image || "",
          rating,
          comment: comment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error("Failed");

      setReviews((prev) => [
        { ...data, _id: data.insertedId || String(Date.now()) },
        ...prev,
      ]);
      setComment("");
      setRating(5);
      toast.success("Thank you for your review!");
    } catch {
      toast.error("Failed to submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length
        ).toFixed(1)
      : null;

  return (
    <section className="mt-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
            CUSTOMER FEEDBACK
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-[#003B2F]">
            Reviews & Ratings{" "}
            {avgRating && (
              <span className="ml-2 text-lg font-bold text-amber-500">
                ★ {avgRating} ({reviews.length})
              </span>
            )}
          </h2>
        </div>

        <Button
          variant="outline"
          onClick={handleToggleWishlist}
          className={`rounded-full font-bold ${
            savedId
              ? "border-red-300 bg-red-50 text-red-600 hover:bg-red-100"
              : "border-[#003B2F]/20 text-[#003B2F] hover:border-[#2FA84F]"
          }`}
        >
          <Heart
            className={`mr-1.5 h-4 w-4 ${savedId ? "fill-red-500 text-red-500" : ""}`}
          />
          {savedId ? "Saved in Wishlist" : "Save to Wishlist"}
        </Button>
      </div>

      {/* Add Review Form */}
      <Card className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#003B2F]/70">
                Your Rating:
              </span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="cursor-pointer"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`h-5 w-5 transition ${
                        star <= rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-[#003B2F]/25"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts about this product..."
              className="w-full rounded-2xl border border-[#003B2F]/15 bg-[#FAF7F0] p-3.5 text-sm outline-none focus:border-[#2FA84F]"
            />

            <Button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#003B2F] px-6 font-bold text-white hover:bg-[#00503f]"
            >
              <Send className="mr-1.5 h-4 w-4" />
              {submitting ? "Posting..." : "Post Review"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <p className="py-6 text-center text-sm text-[#003B2F]/55">
          No reviews yet. Be the first to review this product!
        </p>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <Card
              key={r._id}
              className="rounded-2xl border-[#003B2F]/10 bg-white shadow-xs"
            >
              <CardContent className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {r.userImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={r.userImage}
                        alt={r.userName}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#A6E22E] text-sm font-extrabold text-[#003B2F]">
                        {r.userName.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div>
                      <p className="text-sm font-extrabold text-[#003B2F]">
                        {r.userName}
                      </p>
                      <p className="text-[11px] text-[#003B2F]/55">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-amber-400" />
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-sm text-[#003B2F]/80">{r.comment}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
