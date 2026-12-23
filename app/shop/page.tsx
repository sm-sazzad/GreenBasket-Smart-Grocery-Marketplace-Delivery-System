"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Search,
  Store,
  ShoppingBasket,
  PackageOpen,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
};

type Category = {
  _id: string;
  name: string;
  slug: string;
};

function ShopContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "All";

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState(initialSearch);
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Load categories from MongoDB
  useEffect(() => {
    fetch(`${API_URL}/categories`)
      .then((res) => res.json())
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]));
  }, []);

  // Load products with search, category filter & pagination
  useEffect(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category && category !== "All") params.set("category", category);
    params.set("page", String(page));
    params.set("limit", "8");

    fetch(`${API_URL}/products?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(Array.isArray(data.products) ? data.products : []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      })
      .catch(() => {
        setProducts([]);
        toast.error("Failed to load products.");
      })
      .finally(() => setLoading(false));
  }, [search, category, page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setPage(1);
    setSearch(searchInput);
  };

  const handleCategoryChange = (catName: string) => {
    setLoading(true);
    setPage(1);
    setCategory(catName);
  };

  const handlePageChange = (newPage: number) => {
    setLoading(true);
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F0] text-[#003B2F]">
      <Navbar />

      <main className="flex-1">
        {/* Page Header */}
        <section className="bg-[#003B2F] py-14 text-white">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#A6E22E]">
              ALL GROCERIES
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Shop Fresh Products
            </h1>
            <p className="mt-2 max-w-xl text-sm text-white/75">
              Browse all available groceries from local stores, filter by
              category, or search for your daily essentials.
            </p>

            {/* Search bar */}
            <form
              onSubmit={handleSearch}
              className="mt-6 flex max-w-xl items-center gap-2 rounded-full bg-white p-1.5 shadow-lg"
            >
              <Search className="ml-3 h-4 w-4 shrink-0 text-[#003B2F]/50" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by product name, category, or store..."
                className="h-10 flex-1 border-0 bg-transparent text-[#003B2F] shadow-none focus-visible:ring-0"
              />
              <Button
                type="submit"
                className="h-10 rounded-full bg-[#003B2F] px-6 font-bold text-[#A6E22E] hover:bg-[#00503f]"
              >
                Search
              </Button>
            </form>
          </div>
        </section>

        {/* Filters + Product Grid */}
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
          {/* Category pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleCategoryChange("All")}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                category === "All"
                  ? "bg-[#003B2F] text-[#A6E22E]"
                  : "border border-[#003B2F]/15 bg-white text-[#003B2F] hover:border-[#2FA84F]"
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => handleCategoryChange(cat.name)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  category === cat.name
                    ? "bg-[#003B2F] text-[#A6E22E]"
                    : "border border-[#003B2F]/15 bg-white text-[#003B2F] hover:border-[#2FA84F]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <p className="mt-5 text-sm font-medium text-[#003B2F]/65">
            Showing <span className="font-bold text-[#003B2F]">{products.length}</span>{" "}
            of <span className="font-bold text-[#003B2F]">{total}</span> products
          </p>

          {/* Products */}
          {loading ? (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div
                  key={n}
                  className="h-96 animate-pulse rounded-3xl bg-[#003B2F]/10"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <Card className="mt-8 rounded-3xl border-[#003B2F]/10 bg-white">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF7F0] text-[#003B2F]/50">
                  <PackageOpen className="h-7 w-7" />
                </span>
                <h3 className="mt-4 text-lg font-bold">No products found</h3>
                <p className="mt-1 text-sm text-[#003B2F]/60">
                  Try clearing your search or choosing a different category.
                </p>
                <Button
                  onClick={() => {
                    setLoading(true);
                    setSearch("");
                    setSearchInput("");
                    setCategory("All");
                    setPage(1);
                  }}
                  className="mt-5 rounded-full bg-[#A6E22E] font-bold text-[#003B2F] hover:bg-[#95cf24]"
                >
                  Reset Filters
                </Button>
              </CardContent>
            </Card>
          ) : (
            <motion.div
              key={`${category}-${search}-${page}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
            >
              <AnimatePresence mode="popLayout">
                {products.map((product, i) => {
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
                      transition={{ duration: 0.32, delay: i * 0.04 }}
                      whileHover={{ y: -6 }}
                    >
                      <Card className="group flex h-full flex-col gap-0 overflow-hidden rounded-3xl border-[#003B2F]/10 bg-white py-0 shadow-sm transition-shadow duration-300 hover:shadow-[0_20px_45px_rgba(0,59,47,0.1)]">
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
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-[#003B2F]/60">
                              <Store className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">
                                {product.storeName}
                              </span>
                              <span>·</span>
                              <span className="shrink-0">{product.unit}</span>
                            </p>
                          </div>

                          <div className="mt-4">
                            <div className="flex items-baseline gap-2">
                              <span className="text-xl font-extrabold text-[#003B2F]">
                                ৳{product.discountPrice ?? product.price}
                              </span>
                              {product.discountPrice && (
                                <span className="text-xs font-medium text-[#003B2F]/45 line-through">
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
                                View Details
                              </Button>
                              <Button
                                size="sm"
                                disabled={outOfStock}
                                onClick={() =>
                                  toast.success(
                                    `${product.name} added to basket!`
                                  )
                                }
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => handlePageChange(page - 1)}
                className="rounded-full border-[#003B2F]/20 bg-white"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </Button>

              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNum = i + 1;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => handlePageChange(pageNum)}
                    className={`h-9 w-9 rounded-full text-sm font-bold transition ${
                      page === pageNum
                        ? "bg-[#003B2F] text-[#A6E22E]"
                        : "bg-white text-[#003B2F] hover:bg-[#A6E22E]/30"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <Button
                variant="outline"
                size="sm"
                disabled={page === totalPages}
                onClick={() => handlePageChange(page + 1)}
                className="rounded-full border-[#003B2F]/20 bg-white"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF7F0] text-sm font-bold text-[#003B2F]">
          Loading shop...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
