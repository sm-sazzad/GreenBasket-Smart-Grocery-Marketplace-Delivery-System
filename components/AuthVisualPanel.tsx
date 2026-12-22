"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShoppingBasket,
  Leaf,
  Clock,
  ShieldCheck,
  Star,
  ArrowLeft,
} from "lucide-react";

type AuthVisualPanelProps = {
  eyebrow: string;
  headline: string;
  description: string;
  image: string;
  imageAlt: string;
  floatingLabel: string;
  floatingValue: string;
  quote: string;
  quoteAuthor: string;
};

const highlights = [
  { icon: Clock, text: "2h Delivery" },
  { icon: ShieldCheck, text: "100% Fresh" },
  { icon: Star, text: "4.9 ★ Rated" },
];

export default function AuthVisualPanel({
  eyebrow,
  headline,
  description,
  image,
  imageAlt,
  floatingLabel,
  floatingValue,
  quote,
  quoteAuthor,
}: AuthVisualPanelProps) {
  return (
    <div className="relative hidden flex-col gap-5 overflow-hidden bg-[#003B2F] p-8 text-white lg:sticky lg:top-0 lg:flex lg:h-screen xl:p-10">
      {/* Subtle architectural dot pattern */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      />

      {/* Ambient glow blobs */}
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.15, 0.22, 0.15] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#A6E22E] blur-[100px]"
      />
      <motion.div
        animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.28, 0.2] }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1.2,
        }}
        className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#2FA84F] blur-[110px]"
      />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A6E22E] text-[#003B2F] shadow-[0_6px_20px_rgba(166,226,46,0.3)]">
            <ShoppingBasket className="h-5 w-5" strokeWidth={2.4} />
          </span>
          <span className="text-xl font-extrabold tracking-tight">
            Green<span className="text-[#A6E22E]">Basket</span>
          </span>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white/80 backdrop-blur-md transition hover:border-[#A6E22E]/50 hover:text-[#A6E22E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to store
        </Link>
      </div>

      {/* Editorial Copy + Highlights */}
      <div className="relative z-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A6E22E]/40 bg-white/5 px-3.5 py-1 text-xs font-bold tracking-[0.18em] text-[#A6E22E] backdrop-blur-md">
          <Leaf className="h-3.5 w-3.5" />
          {eyebrow}
        </span>

        <h1 className="mt-4 text-4xl font-black leading-[1.08] tracking-tight text-white xl:text-5xl">
          {headline} <span className="text-[#A6E22E]">FRESH.</span>
        </h1>

        <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/75">
          {description}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <span
                key={item.text}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md"
              >
                <Icon className="h-3.5 w-3.5 text-[#A6E22E]" />
                {item.text}
              </span>
            );
          })}
        </div>
      </div>

      {/* Bottom: Tall Framed Photo filling remaining space cleanly without clipping */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col pb-2">
        <div className="relative min-h-0 flex-1">
          {/* Offset hairline frame */}
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-2 rounded-[1.75rem] border border-[#A6E22E]/20"
          />

          <div className="relative h-full w-full overflow-hidden rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.45)] ring-1 ring-white/20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt={imageAlt}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#003B2F]/90 via-[#003B2F]/20 to-transparent" />

            {/* Floating status badge top-right */}
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute right-4 top-4 rounded-full border border-white/25 bg-[#003B2F]/80 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md"
            >
              <span className="text-white/70">{floatingLabel}: </span>
              <span className="font-bold text-[#A6E22E]">{floatingValue}</span>
            </motion.div>

            {/* Bottom overlay review card */}
            <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-xl">
              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-0.5 text-[#A6E22E]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5 fill-[#A6E22E] text-[#A6E22E]"
                    />
                  ))}
                </div>
                <span className="text-xs font-semibold text-white/80">
                  {quoteAuthor}
                </span>
              </div>
              <p className="mt-1.5 text-xs font-medium leading-relaxed text-white/95 sm:text-sm">
                “{quote}”
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
