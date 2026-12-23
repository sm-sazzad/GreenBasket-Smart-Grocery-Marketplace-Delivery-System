"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  BadgeCheck,
  PackageOpen,
  ShoppingBasket,
  Search,
  Truck,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useCart } from "@/components/CartProvider";
import { API_URL } from "@/lib/api";

type Product = {
  _id: string;
  name: string;
  category: string;
  storeName: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  discountPercent?: number;
  stock: number;
  image: string;
  managerEmail?: string;
};

export default function StoreDetailsPage() {
  const params = useParams();
  const storeName = decodeURIComponent((params?.name as string) || "");
  const { addToCart } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!storeName) return;

    fetch(
      `${API_URL}/products?storeName=${encodeURIComponent(storeName)}&limit=100`
    )
      .then((res) => res.json())
      .then((data) =>
        setProducts(Array.isArray(data.products) ? data.products : [])
      )
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [storeName]);

  const categories = [
    "All",
    ...Array.from(new Set(products.map((p) => p.category))),
  ];

  const filteredProducts = products.filter((p) => {
    const matchCategory =
      selectedCategory === "All" || p.category === selectedCategory;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F0] text-[#003B2F]">
      <Navbar />

      <main className="flex-1">
        {/* Branded Storefront Banner */}
        <section className="relative overflow-hidden bg-[#003B2F] py-14 text-white">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.65) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#A6E22E]/20 blur-[90px]"
          />

          <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <Link
              href="/stores"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white/75 transition hover:text-[#A6E22E]"
            >
              <ArrowLeft className="h-4 w-4" />
              All Partner Stores
            </Link>

            <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#A6E22E] text-2xl font-black text-[#003B2F] shadow-lg sm:h-20 sm:w-20 sm:text-3xl">
                  {storeName ? storeName.charAt(0).toUpperCase() : "S"}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                      {storeName}
                    </h1>
                    <BadgeCheck className="h-6 w-6 text-[#A6E22E]" />
                  </div>
                  <p className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-white/75">
                    <span>{products.length} fresh products available</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 text-[#A6E22E]">
                      <Truck className="h-4 w-4" />
                      2-hour delivery
                    </span>
                  </p>
                </div>
              </div>

              {/* Store-scoped search */}
              <div className="flex w-full max-w-sm items-center gap-2 rounded-full bg-white p-1.5 shadow-lg">
                <Search className="ml-3 h-4 w-4 shrink-0 text-[#003B2F]/50" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search in ${storeName}...`}
                  className="h-9 flex-1 border-0 bg-transparent text-sm text-[#003B2F] shadow-none focus-visible:ring-0"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Category Filter + Products */}
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
          {categories.length > 1 && (
            <div className="mb-8 flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                    selectedCategory === cat
                      ? "bg-[#003B2F] text-[#A6E22E]"
                      : "border border-[#003B2F]/15 bg-white text-[#003B2F] hover:border-[#2FA84F]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-96 animate-pulse rounded-3xl bg-[#003B2F]/10"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <Card className="rounded-3xl border-[#003B2F]/10 bg-white">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <PackageOpen className="h-10 w-10 text-[#003B2F]/40" />
                <h3 className="mt-4 text-lg font-bold">No products found</h3>
                <p className="mt-1 text-sm text-[#003B2F]/60">
                  Try another search term or category inside {storeName}.
                </p>
              </CardContent>
            </Card>
          ) : (
            <motion.div
              key={`${selectedCategory}-${search}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
            >
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((product, i) => {
                  const outOfStock = product.stock <= 0;
                  const discountPct =
                    product.discountPercent && product.discountPercent > 0
                      ? product.discountPercent
                      : product.discountPrice &&
                          product.discountPrice < product.price
                        ? Math.round(
                            ((product.price - product.discountPrice) /
                              product.price) *
                              100
                          )
                        : 0;

                  return (
                    <motion.div
                      key={product._id}
                      initial={{ opacity: 0, y: 18, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3, delay: i * 0.04 }}
                      whileHover={{ y: -6 }}
                    >
                      <Card className="group flex h-full flex-col gap-0 overflow-hidden rounded-3xl border-[#003B2F]/10 bg-white py-0 shadow-sm transition-shadow hover:shadow-[0_20px_45px_rgba(0,59,47,0.1)]">
                        <div className="relative h-52 overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          {discountPct > 0 && (
                            <span className="absolute left-3 top-3 rounded-full bg-[#A6E22E] px-2.5 py-1 text-[11px] font-extrabold text-[#003B2F]">
                              {discountPct}% OFF
                            </span>
                          )}
                          <Badge
                            className={`absolute right-3 top-3 border-0 text-[11px] font-bold ${
                              outOfStock
                                ? "bg-red-100 text-red-700"
                                : "bg-white/90 text-[#003B2F]"
                            }`}
                          >
                            {outOfStock ? "Out of Stock" : "In Stock"}
                          </Badge>
                        </div>

                        <CardContent className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#2FA84F]">
                              {product.category}
                            </p>
                            <h3 className="mt-1 truncate text-lg font-bold">
                              {product.name}
                            </h3>
                            <p className="mt-0.5 text-xs text-[#003B2F]/60">
                              {product.unit}
                            </p>
                          </div>

                          <div className="mt-4">
                            <div className="flex items-baseline gap-2">
                              <span className="text-xl font-extrabold text-[#003B2F]">
                                ৳{product.discountPrice ?? product.price}
                              </span>
                              {product.discountPrice && (
                                <span className="text-xs text-[#003B2F]/45 line-through">
                                  ৳{product.price}
                                </span>
                              )}
                            </div>

                            <div className="mt-3 grid grid-cols-2 gap-2">
                              <Button
                                nativeButton={false}
                                variant="outline"
                                size="sm"
                                className="rounded-full border-[#003B2F]/20 font-bold text-[#003B2F] hover:bg-[#FAF7F0]"
                                render={
                                  <Link href={`/products/${product._id}`} />
                                }
                              >
                                Details
                              </Button>
                              <Button
                                size="sm"
                                disabled={outOfStock}
                                onClick={() => addToCart(product)}
                                className="rounded-full bg-[#003B2F] font-bold text-[#A6E22E] hover:bg-[#00503f]"
                              >
                                <ShoppingBasket className="mr-1 h-3.5 w-3.5" />
                                Add
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
