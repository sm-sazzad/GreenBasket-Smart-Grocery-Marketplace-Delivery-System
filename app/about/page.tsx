"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Leaf,
  Truck,
  ShieldCheck,
  Store,
  HeartHandshake,
  Sparkles,
  ArrowRight,
  Users,
  ShoppingBasket,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";

const STATS = [
  { label: "Local Partner Stores", value: "50+" },
  { label: "Fresh Products", value: "500+" },
  { label: "Average Delivery", value: "2 Hours" },
  { label: "Happy Customers", value: "10K+" },
];

const VALUES = [
  {
    icon: Leaf,
    title: "Farm-Fresh Quality",
    description:
      "Every vegetable, fruit, and pantry staple is sourced daily from trusted local growers and partner stores.",
  },
  {
    icon: Truck,
    title: "Fast 2-Hour Delivery",
    description:
      "From local shelves to your kitchen door — carefully packed and delivered right on schedule.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payments",
    description:
      "Pay effortlessly with Stripe online checkout or Cash on Delivery, protected by JWT security.",
  },
  {
    icon: Sparkles,
    title: "AI Shopping Assistant",
    description:
      "Get instant meal ideas, weekly grocery lists, and live discount recommendations from GreenBasket AI.",
  },
  {
    icon: Store,
    title: "Multi-Store Marketplace",
    description:
      "Browse multiple neighborhood stores in one place, compare deals, and support local merchants.",
  },
  {
    icon: HeartHandshake,
    title: "Transparent Pricing",
    description:
      "Honest everyday prices, real discounts, and zero hidden charges at checkout.",
  },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F0] text-[#003B2F]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Banner */}
        <section className="relative overflow-hidden bg-[#003B2F] px-4 py-20 text-white sm:px-6 lg:px-10 lg:py-28">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#A6E22E]/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#2FA84F]/20 blur-3xl" />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="relative mx-auto max-w-4xl text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#A6E22E]/40 bg-white/5 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#A6E22E]">
              <ShoppingBasket className="h-3.5 w-3.5" />
              ABOUT GREENBASKET
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Fresh groceries,{" "}
              <span className="text-[#A6E22E]">smarter delivery.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
              GreenBasket connects households with trusted neighborhood grocery
              stores — making daily shopping faster, fairer, and powered by
              intelligent AI assistance.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button
                nativeButton={false}
                size="lg"
                className="rounded-full bg-[#A6E22E] px-8 font-bold text-[#003B2F] hover:bg-[#95cf24]"
                render={<Link href="/shop" />}
              >
                Explore Shop
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                nativeButton={false}
                size="lg"
                variant="outline"
                className="rounded-full border-white/30 bg-transparent px-8 font-bold text-white hover:bg-white/10 hover:text-white"
                render={<Link href="/stores" />}
              >
                Partner Stores
              </Button>
            </div>
          </motion.div>
        </section>

        {/* Stats Band */}
        <section className="relative z-10 mx-auto -mt-10 max-w-6xl px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-2 gap-4 rounded-3xl border border-[#003B2F]/10 bg-white p-6 shadow-[0_20px_50px_rgba(0,59,47,0.08)] sm:p-8 lg:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-black text-[#003B2F] sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-[#2FA84F]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Mission Story */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
                OUR MISSION
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Built to save time for families and empower local stores
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#003B2F]/75 sm:text-base">
                Traditional grocery shopping can be time-consuming for customers
                and hard to manage for store owners. GreenBasket brings both
                sides together on one clean, modern platform.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#003B2F]/75 sm:text-base">
                Customers enjoy live inventory, real discounts, secure Stripe
                checkout, and a smart Gemini AI assistant — while Store Managers
                get complete tools to manage stock, pricing, and orders in real
                time.
              </p>
              <div className="mt-6 flex items-center gap-3 text-sm font-bold text-[#003B2F]">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A6E22E] text-[#003B2F]">
                  <Users className="h-5 w-5" />
                </span>
                Trusted by Customers, Store Managers & Admins nationwide
              </div>
            </div>

            <div className="relative overflow-hidden rounded-3xl bg-[#003B2F] p-8 text-white shadow-xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#A6E22E]">
                HOW IT WORKS
              </p>
              <ol className="mt-5 space-y-5 text-sm">
                {[
                  "Browse local stores or ask GreenBasket AI for meal ideas.",
                  "Add fresh groceries to your basket with real-time stock checks.",
                  "Checkout securely with Stripe or Cash on Delivery.",
                  "Track your order live until it reaches your doorstep.",
                ].map((step, i) => (
                  <li key={step} className="flex items-start gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#A6E22E] text-xs font-black text-[#003B2F]">
                      0{i + 1}
                    </span>
                    <p className="pt-1 font-medium text-white/90">{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Core Values Grid */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-10">
          <div className="text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
              WHY CHOOSE US
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              What makes GreenBasket different
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-[#003B2F]/10 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#003B2F] text-[#A6E22E]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-extrabold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#003B2F]/70">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA Banner */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-10">
          <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-[#003B2F] px-8 py-12 text-center text-white sm:flex-row sm:text-left">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#A6E22E]">
                READY TO SHOP?
              </p>
              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                Start filling your GreenBasket today.
              </h2>
            </div>
            <Button
              nativeButton={false}
              size="lg"
              className="shrink-0 rounded-full bg-[#A6E22E] px-8 font-bold text-[#003B2F] hover:bg-[#95cf24]"
              render={<Link href="/shop" />}
            >
              Shop Now
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
