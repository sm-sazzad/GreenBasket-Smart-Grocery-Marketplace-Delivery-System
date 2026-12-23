"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Upload, Loader2, PlusCircle, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useSession } from "@/lib/auth-client";
import { uploadImage } from "@/lib/upload-image";
import { API_URL } from "@/lib/api";

type Category = {
  _id: string;
  name: string;
  slug: string;
};

export default function AddProductPage() {
  const router = useRouter();
  const { data: session } = useSession();

  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [storeName, setStoreName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [unit, setUnit] = useState("1 kg");
  const [stock, setStock] = useState("");
  const [featured, setFeatured] = useState(false);
  const [isSpecialOffer, setIsSpecialOffer] = useState(false);
  const [offerLabel, setOfferLabel] = useState("");
  const [origin, setOrigin] = useState("");
  const [shelfLife, setShelfLife] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [image, setImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Load categories dynamically from MongoDB
  useEffect(() => {
    fetch(`${API_URL}/categories`)
      .then((res) => res.json())
      .then((data: Category[]) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
          setCategory(data[0].name);
        }
      })
      .catch(() => toast.error("Failed to load categories."));
  }, []);

  // Auto-calculate discount percentage from price & discountPrice
  const priceNum = Number(price);
  const discountNum = Number(discountPrice);
  const hasValidDiscount =
    discountPrice !== "" &&
    priceNum > 0 &&
    discountNum > 0 &&
    discountNum < priceNum;
  const discountPercent = hasValidDiscount
    ? Math.round(((priceNum - discountNum) / priceNum) * 100)
    : 0;
  const invalidDiscount =
    discountPrice !== "" && priceNum > 0 && discountNum >= priceNum;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const url = await uploadImage(file, "greenbasket/products");
      setImage(url);
      toast.success("Product image uploaded.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (uploading) {
      toast.error("Please wait for the image upload to finish.");
      return;
    }

    if (!image) {
      toast.error("Please upload a product image.");
      return;
    }

    if (invalidDiscount) {
      toast.error("Discounted price must be lower than the regular price.");
      return;
    }

    // Convert comma-separated tags into a clean array
    const tags = tagsInput
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean);

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          category,
          storeName: storeName.trim(),
          description: description.trim(),
          price: priceNum,
          discountPrice: hasValidDiscount ? discountNum : null,
          discountPercent,
          unit: unit.trim(),
          stock: Number(stock),
          featured,
          isSpecialOffer,
          offerLabel: offerLabel.trim() || null,
          origin: origin.trim() || null,
          shelfLife: shelfLife.trim() || null,
          tags,
          image,
          managerEmail: session?.user?.email || "",
          managerName: session?.user?.name || "",
          soldCount: 0,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to add product.");
      }

      toast.success("Product added to your store!");
      router.push("/dashboard/manager/my-store");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to add product."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
          STORE MANAGER
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Add New Product
        </h1>
        <p className="mt-1 text-sm text-[#003B2F]/65">
          Add a fresh grocery item with image, pricing, discount, and stock
          details.
        </p>
      </div>

      <Card className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm">
        <CardContent className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Image upload */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
                Product Image
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-[#003B2F]/20 bg-[#FAF7F0]/60 p-6 transition hover:border-[#2FA84F]">
                {image ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={image}
                    alt="Product preview"
                    className="h-44 w-full max-w-xs rounded-2xl object-cover shadow-sm"
                  />
                ) : (
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#A6E22E]/30 text-[#003B2F]">
                    {uploading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Upload className="h-5 w-5" />
                    )}
                  </span>
                )}
                <span className="text-sm font-semibold text-[#003B2F]/75">
                  {uploading
                    ? "Uploading to Cloudinary..."
                    : image
                      ? "Click to change product image"
                      : "Click to upload product image"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
                  Product Name
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Fresh Strawberries"
                  className="h-11 rounded-xl border-[#003B2F]/15 bg-[#FAF7F0]/40"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
                  Store Name
                </label>
                <Input
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="e.g. Green Valley Mart"
                  className="h-11 rounded-xl border-[#003B2F]/15 bg-[#FAF7F0]/40"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#003B2F]/15 bg-[#FAF7F0]/40 px-3 text-sm outline-none focus:ring-2 focus:ring-[#2FA84F]"
                  required
                >
                  {categories.length === 0 ? (
                    <option value="">Loading categories...</option>
                  ) : (
                    categories.map((cat) => (
                      <option key={cat._id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
                  Unit
                </label>
                <Input
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="e.g. 1 kg, 500 g, 12 pcs"
                  className="h-11 rounded-xl border-[#003B2F]/15 bg-[#FAF7F0]/40"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
                  Regular Price (৳)
                </label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="450"
                  className="h-11 rounded-xl border-[#003B2F]/15 bg-[#FAF7F0]/40"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
                  Discounted Price (৳) — Optional
                </label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={discountPrice}
                  onChange={(e) => setDiscountPrice(e.target.value)}
                  placeholder="360"
                  className="h-11 rounded-xl border-[#003B2F]/15 bg-[#FAF7F0]/40"
                />
                {/* Auto-calculated discount percentage */}
                {hasValidDiscount && (
                  <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#A6E22E]/30 px-2.5 py-0.5 text-xs font-extrabold text-[#003B2F]">
                    <Tag className="h-3 w-3" />
                    Auto Discount: {discountPercent}% OFF
                  </p>
                )}
                {invalidDiscount && (
                  <p className="mt-1.5 text-xs font-semibold text-red-600">
                    Discounted price must be less than regular price.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
                  Stock Quantity
                </label>
                <Input
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="50"
                  className="h-11 rounded-xl border-[#003B2F]/15 bg-[#FAF7F0]/40"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
                  Offer Label — Optional
                </label>
                <Input
                  value={offerLabel}
                  onChange={(e) => setOfferLabel(e.target.value)}
                  placeholder="e.g. Flash Deal, Weekend Offer"
                  className="h-11 rounded-xl border-[#003B2F]/15 bg-[#FAF7F0]/40"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
                  Origin / Brand — Optional
                </label>
                <Input
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="e.g. Local Farm, Bogura"
                  className="h-11 rounded-xl border-[#003B2F]/15 bg-[#FAF7F0]/40"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
                  Shelf Life — Optional
                </label>
                <Input
                  value={shelfLife}
                  onChange={(e) => setShelfLife(e.target.value)}
                  placeholder="e.g. Best within 5 days"
                  className="h-11 rounded-xl border-[#003B2F]/15 bg-[#FAF7F0]/40"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
                Tags (comma separated) — Optional
              </label>
              <Input
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="e.g. organic, fresh, fruits"
                className="h-11 rounded-xl border-[#003B2F]/15 bg-[#FAF7F0]/40"
              />
            </div>

            <div className="flex flex-wrap gap-6 rounded-2xl bg-[#FAF7F0]/70 px-4 py-3">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#003B2F]">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[#003B2F]"
                />
                Mark as Featured Product
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#003B2F]">
                <input
                  type="checkbox"
                  checked={isSpecialOffer}
                  onChange={(e) => setIsSpecialOffer(e.target.checked)}
                  className="h-4 w-4 accent-[#003B2F]"
                />
                Show in Special Offers
              </label>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
                Description
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write a short description about freshness, origin, and packaging..."
                className="w-full rounded-xl border border-[#003B2F]/15 bg-[#FAF7F0]/40 p-3 text-sm outline-none focus:ring-2 focus:ring-[#2FA84F]"
                required
              />
            </div>

            <Button
              type="submit"
              disabled={submitting || uploading}
              className="h-12 w-full rounded-full bg-[#A6E22E] text-sm font-bold text-[#003B2F] shadow-[0_10px_25px_rgba(166,226,46,0.3)] hover:bg-[#95cf24]"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding Product...
                </>
              ) : (
                <>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Product
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
