"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Tag, Store, PackageOpen } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { API_URL } from "@/lib/api";

type DealProduct = {
  _id: string;
  name: string;
  category: string;
  storeName: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  discountPercent?: number;
  offerLabel?: string | null;
  stock: number;
  image: string;
};

export default function DealsPage() {
  const [deals, setDeals] = useState<DealProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/special-offers`)
      .then((res) => res.json())
      .then((data) => setDeals(Array.isArray(data) ? data : []))
      .catch(() => setDeals([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F0] text-[#003B2F]">
      <Navbar />

      <main className="flex-1">
        {/* Header */}
        <section className="bg-[#003B2F] py-14 text-white">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <Badge
              variant="outline"
              className="gap-1.5 rounded-full border-[#A6E22E]/40 bg-white/5 px-3.5 py-1 text-xs font-bold tracking-[0.18em] text-[#A6E22E]"
            >
              <Tag className="h-3.5 w-3.5" />
              SPECIAL OFFERS
            </Badge>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Today&apos;s Best Grocery Deals
            </h1>
            <p className="mt-2 max-w-xl text-sm text-white/75">
              Save big on fresh fruits, organic veggies, dairy, and pantry
              bundles — updated live from our partner stores.
            </p>
          </div>
        </section>

        {/* Deals grid */}
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-96 animate-pulse rounded-3xl bg-[#003B2F]/10"
                />
              ))}
            </div>
          ) : deals.length === 0 ? (
            <Card className="rounded-3xl border-[#003B2F]/10 bg-white">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF7F0] text-[#003B2F]/50">
                  <PackageOpen className="h-7 w-7" />
                </span>
                <h3 className="mt-4 text-lg font-bold">
                  No active deals right now
                </h3>
                <p className="mt-1 text-sm text-[#003B2F]/60">
                  Check back soon or browse all available groceries in our shop.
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
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {deals.map((item, i) => {
                const discountPct =
                  item.discountPercent && item.discountPercent > 0
                    ? item.discountPercent
                    : item.discountPrice
                      ? Math.round(
                          ((item.price - item.discountPrice) / item.price) * 100
                        )
                      : 0;

                return (
                  <motion.div
                    key={item._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: i * 0.05 }}
                    whileHover={{ y: -6 }}
                  >
                    <Card className="group flex h-full flex-col gap-0 overflow-hidden rounded-3xl border-[#003B2F]/10 bg-white py-0 shadow-sm transition-shadow duration-300 hover:shadow-[0_20px_45px_rgba(0,59,47,0.1)]">
                      <div className="relative h-56 overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute left-4 top-4 rounded-full bg-[#A6E22E] px-3 py-1 text-xs font-extrabold text-[#003B2F]">
                          {discountPct}% OFF
                        </span>
                        {item.offerLabel && (
                          <span className="absolute right-4 top-4 rounded-full bg-[#003B2F]/85 px-3 py-1 text-[11px] font-bold text-[#A6E22E] backdrop-blur-md">
                            {item.offerLabel}
                          </span>
                        )}
                      </div>

                      <CardContent className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-[#2FA84F]">
                            {item.category}
                          </p>
                          <h3 className="mt-1 text-xl font-bold">
                            {item.name}
                          </h3>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-[#003B2F]/60">
                            <Store className="h-3.5 w-3.5" />
                            {item.storeName} · {item.unit}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-4">
                          <div className="flex items-baseline gap-2.5">
                            <span className="text-2xl font-extrabold text-[#003B2F]">
                              ৳{item.discountPrice ?? item.price}
                            </span>
                            <span className="text-sm font-medium text-[#003B2F]/45 line-through">
                              ৳{item.price}
                            </span>
                          </div>
                          <Button
                            nativeButton={false}
                            className="rounded-full bg-[#003B2F] px-5 font-bold text-[#A6E22E] hover:bg-[#00503f]"
                            render={<Link href={`/products/${item._id}`} />}
                          >
                            Shop Now
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
