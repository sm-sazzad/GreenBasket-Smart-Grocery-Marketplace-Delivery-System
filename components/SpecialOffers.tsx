"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { API_URL } from "@/lib/api";

type OfferProduct = {
  _id: string;
  name: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  discountPercent?: number;
  offerLabel?: string | null;
  image: string;
};

export default function SpecialOffers() {
  const [offers, setOffers] = useState<OfferProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/special-offers`)
      .then((res) => res.json())
      .then((data) => setOffers(Array.isArray(data) ? data.slice(0, 3) : []))
      .catch(() => setOffers([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="bg-[#003B2F] py-20 text-white">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <Badge
              variant="outline"
              className="gap-1.5 rounded-full border-[#A6E22E]/40 bg-white/5 px-3.5 py-1 text-xs font-bold tracking-[0.18em] text-[#A6E22E]"
            >
              <Tag className="h-3.5 w-3.5" />
              SPECIAL OFFERS
            </Badge>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Fresh deals worth grabbing
            </h2>
          </div>
          <Button
            nativeButton={false}
            variant="outline"
            className="w-fit rounded-full border-white/25 bg-transparent text-white hover:border-[#A6E22E] hover:bg-transparent hover:text-[#A6E22E]"
            render={<Link href="/deals" />}
          >
            View All Deals <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
        </motion.div>

        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-3xl bg-white/10"
              />
            ))}
          </div>
        ) : offers.length === 0 ? (
          <p className="mt-10 text-sm text-white/65">
            No active discount offers right now.
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {offers.map((item, i) => {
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
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: i * 0.1 }}
                  whileHover={{ y: -6 }}
                >
                  <Card className="group flex h-full flex-col gap-0 overflow-hidden rounded-3xl border-white/15 bg-white/5 py-0 text-white backdrop-blur-md transition-colors hover:border-[#A6E22E]/40">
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
                        <p className="text-xs font-medium text-white/60">
                          {item.unit}
                        </p>
                        <h3 className="mt-1 text-xl font-bold">{item.name}</h3>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-4">
                        <div className="flex items-baseline gap-2.5">
                          <span className="text-2xl font-extrabold text-[#A6E22E]">
                            ৳{item.discountPrice ?? item.price}
                          </span>
                          <span className="text-sm font-medium text-white/45 line-through">
                            ৳{item.price}
                          </span>
                        </div>
                        <Button
                          nativeButton={false}
                          className="rounded-full bg-[#A6E22E] px-5 font-bold text-[#003B2F] hover:bg-[#95cf24]"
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
      </div>
    </section>
  );
}
