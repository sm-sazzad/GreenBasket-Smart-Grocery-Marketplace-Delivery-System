"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const categories = [
  {
    name: "Fresh Fruits",
    items: "45+ items",
    image:
      "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Organic Veggies",
    items: "60+ items",
    image:
      "https://images.unsplash.com/photo-1597362925123-77861d3fbac7?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Dairy & Eggs",
    items: "30+ items",
    image:
      "https://images.unsplash.com/photo-1628088062854-d1870b4553da?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Rice & Pantry",
    items: "50+ items",
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=600&auto=format&fit=crop",
  },
];

export default function ShopByCategory() {
  return (
    <section className="bg-[#FAF7F0] py-20 text-[#003B2F]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
              SHOP BY CATEGORY
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Gathered from local shelves
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#003B2F] transition hover:text-[#2FA84F]"
          >
            Explore all categories <ArrowUpRight className="h-4 w-4" />
          </Link>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              whileHover={{ y: -6 }}
            >
              <Link href={`/shop?category=${encodeURIComponent(cat.name)}`}>
                <Card className="group h-full overflow-hidden rounded-3xl border-[#003B2F]/10 bg-white shadow-sm transition-shadow duration-300 hover:shadow-[0_20px_45px_rgba(0,59,47,0.1)]">
                  <div className="relative h-48 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <CardContent className="flex items-center justify-between p-5">
                    <div>
                      <h3 className="text-lg font-bold">{cat.name}</h3>
                      <p className="text-xs font-medium text-[#003B2F]/60">
                        {cat.items}
                      </p>
                    </div>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF7F0] text-[#003B2F] transition-colors group-hover:bg-[#A6E22E]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
