"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Store, ArrowRight, PackageOpen } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { API_URL } from "@/lib/api";

type StoreItem = {
  _id: string;
  totalProducts: number;
  image: string;
  categories: string[];
};

export default function StoresPage() {
  const [stores, setStores] = useState<StoreItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/stores`)
      .then((res) => res.json())
      .then((data) => setStores(Array.isArray(data) ? data : []))
      .catch(() => setStores([]))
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
              <Store className="h-3.5 w-3.5" />
              PARTNER STORES
            </Badge>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Explore Local Grocery Stores
            </h1>
            <p className="mt-2 max-w-xl text-sm text-white/75">
              Shop directly from trusted neighborhood markets and local farms
              delivering fresh daily via GreenBasket.
            </p>
          </div>
        </section>

        {/* Stores grid */}
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-3xl bg-[#003B2F]/10"
                />
              ))}
            </div>
          ) : stores.length === 0 ? (
            <Card className="rounded-3xl border-[#003B2F]/10 bg-white">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF7F0] text-[#003B2F]/50">
                  <PackageOpen className="h-7 w-7" />
                </span>
                <h3 className="mt-4 text-lg font-bold">No stores found</h3>
                <p className="mt-1 text-sm text-[#003B2F]/60">
                  Stores will appear here as soon as managers add products.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {stores.map((store) => (
                <Card
                  key={store._id}
                  className="group flex h-full flex-col gap-0 overflow-hidden rounded-3xl border-[#003B2F]/10 bg-white py-0 shadow-sm transition hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(0,59,47,0.1)]"
                >
                  <div className="relative h-52 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={store.image}
                      alt={store._id}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute right-4 top-4 rounded-full bg-[#003B2F]/85 px-3 py-1 text-xs font-bold text-[#A6E22E] backdrop-blur-md">
                      {store.totalProducts}{" "}
                      {store.totalProducts === 1 ? "Product" : "Products"}
                    </span>
                  </div>

                  <CardContent className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h3 className="text-xl font-bold">{store._id}</h3>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {store.categories.map((cat) => (
                          <span
                            key={cat}
                            className="rounded-full bg-[#FAF7F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#003B2F]/75"
                          >
                            {cat}
                          </span>
                        ))}
                      </div>
                    </div>

                    <Button
                      nativeButton={false}
                      className="mt-5 w-full rounded-full bg-[#003B2F] font-bold text-[#A6E22E] hover:bg-[#00503f]"
                      render={
                        <Link
                          href={`/shop?search=${encodeURIComponent(store._id)}`}
                        />
                      }
                    >
                      Visit Store
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
