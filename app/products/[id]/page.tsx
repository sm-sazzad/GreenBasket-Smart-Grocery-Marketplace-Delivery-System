"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  Store,
  ShoppingBasket,
  Minus,
  Plus,
  Clock,
  MapPin,
  Tag,
  PackageOpen,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { API_URL } from "@/lib/api";

type Product = {
  _id: string;
  name: string;
  category: string;
  storeName: string;
  description: string;
  price: number;
  discountPrice?: number | null;
  discountPercent?: number;
  unit: string;
  stock: number;
  image: string;
  offerLabel?: string | null;
  origin?: string | null;
  shelfLife?: string | null;
  tags?: string[];
  managerName?: string;
};

export default function ProductDetailsPage() {
  const params = useParams();
  const id = params?.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    fetch(`${API_URL}/products/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Product | null) => {
        setProduct(data);
        if (data?.category) {
          fetch(
            `${API_URL}/products?category=${encodeURIComponent(data.category)}&limit=4`
          )
            .then((res) => res.json())
            .then((rel) => {
              const items = Array.isArray(rel.products) ? rel.products : [];
              setRelated(items.filter((p: Product) => p._id !== data._id));
            })
            .catch(() => setRelated([]));
        }
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    toast.success(`${quantity} × ${product.name} added to your basket!`);
  };

  const discountPct = product
    ? product.discountPercent && product.discountPercent > 0
      ? product.discountPercent
      : product.discountPrice && product.discountPrice < product.price
        ? Math.round(
            ((product.price - product.discountPrice) / product.price) * 100
          )
        : 0
    : 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F0] text-[#003B2F]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-10 sm:px-6 lg:px-10">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#003B2F]/75 transition hover:text-[#2FA84F]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Shop
        </Link>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="h-96 animate-pulse rounded-3xl bg-[#003B2F]/10" />
            <div className="space-y-4">
              <div className="h-8 w-1/3 animate-pulse rounded-xl bg-[#003B2F]/10" />
              <div className="h-12 w-3/4 animate-pulse rounded-xl bg-[#003B2F]/10" />
              <div className="h-28 w-full animate-pulse rounded-xl bg-[#003B2F]/10" />
            </div>
          </div>
        ) : !product ? (
          <Card className="mt-8 rounded-3xl border-[#003B2F]/10 bg-white">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <PackageOpen className="h-10 w-10 text-[#003B2F]/40" />
              <h2 className="mt-4 text-xl font-bold">Product not found</h2>
              <p className="mt-1 text-sm text-[#003B2F]/60">
                This item may have been removed from the store.
              </p>
              <Button
                nativeButton={false}
                className="mt-5 rounded-full bg-[#A6E22E] font-bold text-[#003B2F] hover:bg-[#95cf24]"
                render={<Link href="/shop" />}
              >
                Browse Shop
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-2"
            >
              {/* Product Image */}
              <div className="relative overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-[#003B2F]/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-[340px] w-full object-cover sm:h-[460px]"
                />
                {discountPct > 0 && (
                  <span className="absolute left-4 top-4 rounded-full bg-[#A6E22E] px-3.5 py-1.5 text-xs font-extrabold text-[#003B2F] shadow-sm">
                    {discountPct}% OFF
                  </span>
                )}
                {product.offerLabel && (
                  <span className="absolute right-4 top-4 rounded-full bg-[#003B2F]/85 px-3.5 py-1.5 text-xs font-bold text-[#A6E22E] backdrop-blur-md">
                    {product.offerLabel}
                  </span>
                )}
              </div>

              {/* Product Info */}
              <div className="flex flex-col justify-center">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="rounded-full bg-[#A6E22E]/30 px-3 py-1 text-xs font-bold text-[#003B2F] hover:bg-[#A6E22E]/30">
                    {product.category}
                  </Badge>
                  <Badge
                    className={`rounded-full border-0 px-3 py-1 text-xs font-bold ${
                      product.stock <= 0
                        ? "bg-red-100 text-red-700"
                        : product.stock <= 10
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {product.stock <= 0
                      ? "Out of Stock"
                      : `${product.stock} in stock`}
                  </Badge>
                </div>

                <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {product.name}
                </h1>

                <p className="mt-2 text-sm font-semibold text-[#003B2F]/60">
                  Unit: {product.unit}
                </p>

                <div className="mt-5 flex items-baseline gap-3">
                  <span className="text-4xl font-black text-[#003B2F]">
                    ৳{product.discountPrice ?? product.price}
                  </span>
                  {product.discountPrice && (
                    <span className="text-lg font-medium text-[#003B2F]/45 line-through">
                      ৳{product.price}
                    </span>
                  )}
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[#003B2F]/80">
                  {product.description}
                </p>

                {/* Store & extra info */}
                <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-[#003B2F]/10 bg-white p-4 sm:grid-cols-2">
                  <div className="flex items-center gap-2.5 text-sm">
                    <Store className="h-4 w-4 text-[#2FA84F]" />
                    <span>
                      <span className="text-[#003B2F]/60">Store: </span>
                      <Link
                        href={`/shop?search=${encodeURIComponent(product.storeName)}`}
                        className="font-bold hover:text-[#2FA84F]"
                      >
                        {product.storeName}
                      </Link>
                    </span>
                  </div>

                  {product.origin && (
                    <div className="flex items-center gap-2.5 text-sm">
                      <MapPin className="h-4 w-4 text-[#2FA84F]" />
                      <span>
                        <span className="text-[#003B2F]/60">Origin: </span>
                        <span className="font-semibold">{product.origin}</span>
                      </span>
                    </div>
                  )}

                  {product.shelfLife && (
                    <div className="flex items-center gap-2.5 text-sm sm:col-span-2">
                      <Clock className="h-4 w-4 text-[#2FA84F]" />
                      <span>
                        <span className="text-[#003B2F]/60">Shelf Life: </span>
                        <span className="font-semibold">
                          {product.shelfLife}
                        </span>
                      </span>
                    </div>
                  )}
                </div>

                {/* Tags */}
                {product.tags && product.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Tag className="h-3.5 w-3.5 text-[#003B2F]/50" />
                    {product.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-[#003B2F]/70 ring-1 ring-[#003B2F]/10"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Quantity + Add to Cart */}
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <div className="flex items-center rounded-full border border-[#003B2F]/15 bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={product.stock <= 0}
                      className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#FAF7F0] disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-10 text-center text-sm font-bold">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(product.stock || 1, q + 1))
                      }
                      disabled={product.stock <= 0}
                      className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#FAF7F0] disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <Button
                    size="lg"
                    disabled={product.stock <= 0}
                    onClick={handleAddToCart}
                    className="h-11 flex-1 rounded-full bg-[#A6E22E] px-8 font-bold text-[#003B2F] shadow-[0_10px_25px_rgba(166,226,46,0.3)] hover:bg-[#95cf24]"
                  >
                    <ShoppingBasket className="mr-2 h-4 w-4" />
                    {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
                  </Button>
                </div>
              </div>
            </motion.div>

            {/* Related Products */}
            {related.length > 0 && (
              <section className="mt-20">
                <h2 className="text-2xl font-extrabold tracking-tight">
                  More in {product.category}
                </h2>
                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {related.slice(0, 4).map((item, i) => (
                    <motion.div
                      key={item._id}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.35, delay: i * 0.05 }}
                      whileHover={{ y: -5 }}
                    >
                      <Link href={`/products/${item._id}`}>
                        <Card className="group flex h-full flex-col gap-0 overflow-hidden rounded-3xl border-[#003B2F]/10 bg-white py-0 shadow-sm">
                          <div className="h-44 overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                          <CardContent className="p-4">
                            <h3 className="truncate font-bold">{item.name}</h3>
                            <p className="mt-1 text-sm font-extrabold text-[#2FA84F]">
                              ৳{item.discountPrice ?? item.price}
                            </p>
                          </CardContent>
                        </Card>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
