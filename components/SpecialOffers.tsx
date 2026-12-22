"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const offers = [
  {
    name: "Organic Honeycrisp Apples",
    unit: "1 kg pack",
    originalPrice: "৳420",
    discountedPrice: "৳315",
    discount: "25% OFF",
    image:
      "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Farm Fresh Avocado Trio",
    unit: "3 pcs pack",
    originalPrice: "৳650",
    discountedPrice: "৳480",
    discount: "26% OFF",
    image:
      "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Artisan Sourdough & Eggs Bundle",
    unit: "1 loaf + 12 eggs",
    originalPrice: "৳520",
    discountedPrice: "৳390",
    discount: "25% OFF",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600&auto=format&fit=crop",
  },
];

export default function SpecialOffers() {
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

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {offers.map((item, i) => (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: i * 0.1 }}
              whileHover={{ y: -6 }}
            >
              <Card className="group flex h-full flex-col overflow-hidden rounded-3xl border-white/15 bg-white/5 text-white backdrop-blur-md transition-colors hover:border-[#A6E22E]/40">
                <div className="relative h-56 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-[#A6E22E] px-3 py-1 text-xs font-extrabold text-[#003B2F]">
                    {item.discount}
                  </span>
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
                        {item.discountedPrice}
                      </span>
                      <span className="text-sm font-medium text-white/45 line-through">
                        {item.originalPrice}
                      </span>
                    </div>
                    <Button
                      nativeButton={false}
                      className="rounded-full bg-[#A6E22E] px-5 font-bold text-[#003B2F] hover:bg-[#95cf24]"
                      render={<Link href="/shop" />}
                    >
                      Shop Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
