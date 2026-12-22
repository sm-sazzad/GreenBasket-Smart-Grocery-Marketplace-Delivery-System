"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Star, Store, ShoppingBag, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const steps = [
  {
    step: "01",
    icon: Store,
    title: "Browse Local Stores",
    description:
      "Explore fresh produce, pantry staples, and daily deals from nearby partner stores.",
  },
  {
    step: "02",
    icon: ShoppingBag,
    title: "Fill Your Basket",
    description:
      "Add items to your cart, ask our AI grocery assistant for ideas, and pick your delivery slot.",
  },
  {
    step: "03",
    icon: Sparkles,
    title: "Fast Doorstep Delivery",
    description:
      "Pay online or via Cash on Delivery and track your order live until it arrives fresh.",
  },
];

const testimonials = [
  {
    name: "Nusrat Jahan",
    location: "Dhanmondi, Dhaka",
    quote:
      "The vegetables always arrive crisp and well-packed. Ordering weekly groceries now takes me five minutes instead of an hour in traffic.",
  },
  {
    name: "Tanvir Ahmed",
    location: "Banani, Dhaka",
    quote:
      "Love the store-by-store transparency and instant discounts. Their 2-hour delivery actually shows up on time.",
  },
  {
    name: "Farhana Karim",
    location: "Uttara, Dhaka",
    quote:
      "Everything from fresh fruits to pantry essentials is in one place, and checkout with SSLCommerz is super smooth.",
  },
];

export default function AdditionalSections() {
  return (
    <>
      {/* Additional Section 1: How It Works */}
      <section className="border-t border-[#003B2F]/10 bg-white py-20 text-[#003B2F]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-2xl text-center"
          >
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
              HOW IT WORKS
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              From local farm to your kitchen in 3 steps
            </h2>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {steps.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.div
                  key={s.step}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: i * 0.1 }}
                  className="relative rounded-3xl border border-[#003B2F]/10 bg-[#FAF7F0] p-7"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#003B2F] text-[#A6E22E]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-3xl font-black text-[#003B2F]/15">
                      {s.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-bold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#003B2F]/70">
                    {s.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Additional Section 2: Testimonials + CTA Banner */}
      <section className="bg-[#FAF7F0] py-20 text-[#003B2F]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-2xl text-center"
          >
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
              LOVED BY CUSTOMERS
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Freshness our shoppers trust
            </h2>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                whileHover={{ y: -4 }}
              >
                <Card className="h-full rounded-3xl border-[#003B2F]/10 bg-white shadow-sm">
                  <CardContent className="flex h-full flex-col justify-between p-6">
                    <div>
                      <div className="flex gap-1 text-[#A6E22E]">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-4 w-4 fill-[#A6E22E] text-[#A6E22E]"
                          />
                        ))}
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-[#003B2F]/80">
                        “{t.quote}”
                      </p>
                    </div>
                    <div className="mt-6 border-t border-[#003B2F]/10 pt-4">
                      <p className="text-sm font-bold">{t.name}</p>
                      <p className="text-xs text-[#003B2F]/55">{t.location}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Dark Green CTA Banner */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="mt-16 overflow-hidden rounded-[2rem] bg-[#003B2F] text-white shadow-[0_25px_60px_rgba(0,59,47,0.22)]"
          >
            <div className="grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#A6E22E]">
                  READY TO SHOP SMARTER?
                </p>
                <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Get fresh groceries delivered in 2 hours
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75">
                  Create your free GreenBasket account or partner with us as a
                  Store Manager to reach thousands of local shoppers.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Button
                    nativeButton={false}
                    size="lg"
                    className="rounded-full bg-[#A6E22E] px-7 font-bold text-[#003B2F] hover:bg-[#95cf24]"
                    render={<Link href="/shop" />}
                  >
                    Start Shopping <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Button>
                  <Button
                    nativeButton={false}
                    size="lg"
                    variant="outline"
                    className="rounded-full border-white/30 bg-transparent px-7 font-semibold text-white hover:bg-white/10 hover:text-white"
                    render={<Link href="/register" />}
                  >
                    Become a Store Manager
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl ring-1 ring-white/15">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=900&auto=format&fit=crop"
                    alt="Fresh grocery basket"
                    className="h-56 w-full object-cover sm:h-64"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
