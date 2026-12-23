"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Search,
  Star,
  Plus,
  Check,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Leaf,
  Clock,
} from "lucide-react";
/* shadcn/ui components */
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

/* ---------- 3 hero slides ---------- */
const slides = [
  {
    eyebrow: "100% FRESH · DAILY",
    heading: "Eat fresh. Live better.",
    description:
      "Farm-fresh vegetables, fruits and daily essentials from your local stores — delivered to your door in 2 hours.",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1200&auto=format&fit=crop",
    badge: "Picked Today · 2h Delivery",
  },
  {
    eyebrow: "STRAIGHT FROM THE FARM",
    heading: "Picked this morning.",
    description:
      "Seasonal produce sourced from trusted local farmers, checked for quality before it reaches your basket.",
    image:
      "https://images.unsplash.com/photo-1488459716781-31db52582fe9?q=80&w=1200&auto=format&fit=crop",
    badge: "50+ Partner Farms",
  },
  {
    eyebrow: "SAVE MORE EVERY DAY",
    heading: "Deals you can taste.",
    description:
      "Special offers on fruits, vegetables and pantry staples — fresh quality at prices that make sense.",
    image:
      "https://images.unsplash.com/photo-1610832958506-aa56368176cf?q=80&w=1200&auto=format&fit=crop",
    badge: "Up to 30% Off Daily",
  },
];

/* ---------- Floating glass cards (desktop only, spaced apart) ---------- */
const floatingCards = [
  {
    name: "Fresh Strawberries",
    tag: "ORGANIC",
    price: "৳450",
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?q=80&w=400&auto=format&fit=crop",
    position: "left-[3%] top-[14%]",
    tilt: -3,
    delay: 0,
  },
  {
    name: "Veggie Box",
    tag: "BESTSELLER",
    price: "৳649",
    rating: "4.8",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=400&auto=format&fit=crop",
    position: "left-[5%] bottom-[23%]",
    tilt: 2,
    delay: 0.7,
  },
  {
    name: "Premium Oranges",
    tag: "SEASONAL",
    price: "৳420",
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1547514701-42782101795e?q=80&w=400&auto=format&fit=crop",
    position: "right-[3%] top-[14%]",
    tilt: 3,
    delay: 0.35,
  },
  {
    name: "Leafy Greens",
    tag: "FARM FRESH",
    price: "৳180",
    rating: "4.7",
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=400&auto=format&fit=crop",
    position: "right-[5%] bottom-[23%]",
    tilt: -2,
    delay: 1.05,
  },
];

const quickCategories = [
  "Fresh Fruits",
  "Organic Veggies",
  "Dairy & Eggs",
  "Rice & Pantry",
];

const trustStats = [
  { value: "10k+", label: "Happy Homes" },
  { value: "50+", label: "Local Stores" },
  { value: "4.9 ★", label: "Customer Rating" },
];

const marqueeItems = [
  "FARM FRESH",
  "FREE DELIVERY OVER ৳1,000",
  "2-HOUR DELIVERY",
  "100% ORGANIC",
  "LOCAL STORES",
  "BEST PRICES",
];

const SLIDE_DURATION = 5500;
const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function Hero({
  onAddToCart,
}: {
  onAddToCart?: (productName: string) => void;
}) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [query, setQuery] = useState("");
  const [addedCard, setAddedCard] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  /* Auto slide that resets timer on manual click and pauses on hover */
  useEffect(() => {
    if (isPaused) return;
    const id = setTimeout(
      () => setIndex((i) => (i + 1) % slides.length),
      SLIDE_DURATION
    );
    return () => clearTimeout(id);
  }, [index, isPaused]);

  /* Smooth mouse parallax */
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 45, damping: 20, mass: 0.8 });
  const sy = useSpring(my, { stiffness: 45, damping: 20, mass: 0.8 });
  const bgX = useTransform(sx, (v) => v * -18);
  const cardX = useTransform(sx, (v) => v * 12);
  const cardY = useTransform(sy, (v) => v * 9);
  const imgX = useTransform(sx, (v) => v * 6);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set(((e.clientX - rect.left) / rect.width - 0.5) * 2);
    my.set(((e.clientY - rect.top) / rect.height - 0.5) * 2);
  };

  const handleMouseLeave = () => {
    mx.set(0);
    my.set(0);
    setIsPaused(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/shop?search=${encodeURIComponent(query.trim())}`);
  };

  const handleAddCard = (name: string) => {
    onAddToCart?.(name);
    setAddedCard(name);
    setTimeout(() => {
      setAddedCard((prev) => (prev === name ? null : prev));
    }, 1400);
  };

  const prevSlide = () =>
    setIndex((i) => (i - 1 + slides.length) % slides.length);
  const nextSlide = () => setIndex((i) => (i + 1) % slides.length);

  const slide = slides[index];

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden bg-[#003B2F] text-white"
    >
      {/* Subtle architectural dot pattern + center radial spotlight */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[28%] h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(166,226,46,0.16)_0%,rgba(0,59,47,0)_70%)]"
      />

      {/* Ambient glow blobs with gentle breathing */}
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.14, 0.2, 0.14] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -left-40 top-0 h-[420px] w-[420px] rounded-full bg-[#A6E22E] blur-[130px]"
      />
      <motion.div
        animate={{ scale: [1, 1.1, 1], opacity: [0.22, 0.3, 0.22] }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1.5,
        }}
        className="pointer-events-none absolute -right-40 bottom-24 h-[420px] w-[420px] rounded-full bg-[#2FA84F] blur-[130px]"
      />

      {/* Giant filled FRESH behind everything (parallax outer + drift inner) */}
      <motion.div
        aria-hidden
        style={{ x: bgX }}
        className="pointer-events-none absolute left-1/2 top-[6%] z-0 -translate-x-1/2 select-none"
      >
        <motion.h2
          animate={{ x: [0, -24, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="whitespace-nowrap text-[24vw] font-black leading-none tracking-tight text-white/[0.06] lg:text-[21rem]"
        >
          FRESH
        </motion.h2>
      </motion.div>

      <div className="relative z-10 mx-auto flex min-h-[calc(100svh-72px)] max-w-[1440px] flex-col items-center px-4 pb-10 pt-10 sm:px-6 lg:px-10">
        {/* Eyebrow */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slide.eyebrow}
            initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
            transition={{ duration: 0.45, ease: smoothEase }}
          >
            <Badge
              variant="outline"
              className="gap-2 rounded-full border-[#A6E22E]/40 bg-white/5 px-4 py-1.5 text-xs font-bold tracking-[0.22em] text-[#A6E22E] backdrop-blur-md hover:bg-white/5"
            >
              <Leaf className="h-3.5 w-3.5" />
              {slide.eyebrow}
            </Badge>
          </motion.div>
        </AnimatePresence>

        {/* Centre arch image with double-ring editorial frame */}
        <motion.div
          style={{ x: imgX }}
          className="relative mt-8 w-[min(78vw,420px)]"
        >
          {/* Outer offset hairline ring */}
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-3 rounded-t-[999px] rounded-b-[2.5rem] border border-[#A6E22E]/20"
          />

          {/* Floating live status pill on top-right of arch */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={slide.badge}
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.95 }}
              transition={{ duration: 0.4, ease: smoothEase }}
              className="absolute -right-2 top-8 z-20 hidden items-center gap-1.5 rounded-full border border-white/25 bg-[#003B2F]/80 px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_12px_30px_rgba(0,0,0,0.35)] backdrop-blur-md sm:flex"
            >
              <Clock className="h-3.5 w-3.5 text-[#A6E22E]" />
              {slide.badge}
            </motion.div>
          </AnimatePresence>

          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2rem] shadow-[0_30px_80px_rgba(0,0,0,0.5)] ring-1 ring-white/25">
            <AnimatePresence initial={false}>
              <motion.img
                key={slide.image}
                src={slide.image}
                alt={slide.heading}
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1.02 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.95, ease: smoothEase }}
                className="absolute inset-0 h-full w-full object-cover will-change-transform"
              />
            </AnimatePresence>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#003B2F]/65 via-transparent to-transparent" />
          </div>

          {/* Solid FRESH overlapping the photo (3D perspective letter entrance) */}
          <h1
            aria-label="Fresh"
            className="pointer-events-none absolute -bottom-7 left-1/2 flex -translate-x-1/2 text-[19vw] font-black leading-none tracking-tight text-[#A6E22E] drop-shadow-[0_10px_30px_rgba(0,0,0,0.45)] [perspective:800px] sm:text-8xl lg:text-9xl"
          >
            {"FRESH".split("").map((letter, i) => (
              <motion.span
                key={i}
                initial={{
                  opacity: 0,
                  y: 48,
                  rotateX: 65,
                  filter: "blur(6px)",
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  rotateX: 0,
                  filter: "blur(0px)",
                }}
                transition={{
                  delay: 0.12 + i * 0.08,
                  type: "spring",
                  stiffness: 150,
                  damping: 18,
                }}
              >
                {letter}
              </motion.span>
            ))}
          </h1>
        </motion.div>

        {/* Heading + description (changes per slide) */}
        <div className="mt-16 max-w-xl text-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={slide.heading}
              initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
              transition={{ duration: 0.45, ease: smoothEase }}
            >
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                {slide.heading}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-white/75">
                {slide.description}
              </p>
            </motion.div>
          </AnimatePresence>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.5, ease: smoothEase }}
            className="mt-6 flex flex-wrap items-center justify-center gap-3"
          >
            <Button
              nativeButton={false}
              size="lg"
              className="group rounded-full bg-[#A6E22E] px-8 font-bold text-[#003B2F] shadow-[0_12px_35px_rgba(166,226,46,0.35)] transition-all duration-300 hover:scale-[1.03] hover:bg-[#95cf24] active:scale-[0.98]"
              render={<Link href="/shop" />}
            >
              Shop Now
              <ArrowRight className="ml-1 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Button>

            {/* Prev / Next + Progress Dots + Counter */}
            <div className="flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 backdrop-blur-md">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="flex h-6 w-6 items-center justify-center rounded-full text-white/75 transition hover:bg-white/15 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-1.5">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Go to slide ${i + 1}`}
                    className={`relative h-2 overflow-hidden rounded-full transition-all duration-300 ${
                      i === index
                        ? "w-8 bg-white/25"
                        : "w-2 bg-white/35 hover:bg-white/60"
                    }`}
                  >
                    {i === index && (
                      <motion.span
                        key={`${index}-${isPaused}`}
                        initial={{ width: "0%" }}
                        animate={{ width: isPaused ? "40%" : "100%" }}
                        transition={{
                          duration: isPaused ? 0.3 : SLIDE_DURATION / 1000,
                          ease: "linear",
                        }}
                        className="absolute inset-y-0 left-0 rounded-full bg-[#A6E22E]"
                      />
                    )}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="flex h-6 w-6 items-center justify-center rounded-full text-white/75 transition hover:bg-white/15 hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <span className="pl-1 text-xs font-semibold tabular-nums text-white/70">
                0{index + 1}/0{slides.length}
              </span>
            </div>
          </motion.div>
        </div>

        {/* Search pill */}
        <motion.form
          onSubmit={handleSearch}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.5, ease: smoothEase }}
          className="mt-7 flex w-full max-w-xl items-center gap-2 rounded-full bg-white p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.35)] transition-shadow duration-300 focus-within:shadow-[0_20px_55px_rgba(166,226,46,0.25)]"
        >
          <Search className="ml-3 h-5 w-5 shrink-0 text-[#003B2F]/50" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search vegetables, fruits, rice, eggs…"
            className="h-11 flex-1 border-0 bg-transparent text-[#003B2F] shadow-none placeholder:text-[#003B2F]/45 focus-visible:ring-0"
          />
          <Button
            type="submit"
            className="h-11 shrink-0 rounded-full bg-[#003B2F] px-6 font-semibold text-white transition-transform duration-200 hover:bg-[#00503f] active:scale-[0.97]"
          >
            Search
          </Button>
        </motion.form>

        {/* Quick category chips */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.72, duration: 0.45, ease: smoothEase }}
          className="mt-4 flex flex-wrap items-center justify-center gap-2"
        >
          {quickCategories.map((cat) => (
            <Link
              key={cat}
              href={`/shop?category=${encodeURIComponent(cat)}`}
              className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium text-white/80 backdrop-blur-sm transition-all duration-200 hover:border-[#A6E22E]/60 hover:bg-[#A6E22E]/15 hover:text-[#A6E22E]"
            >
              {cat}
            </Link>
          ))}
        </motion.div>

        {/* Trust / social proof strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.85, duration: 0.5 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-6 border-t border-white/10 pt-5 sm:gap-10"
        >
          {trustStats.map((stat, i) => (
            <div key={stat.label} className="flex items-center gap-6 sm:gap-10">
              <div className="text-center">
                <p className="text-lg font-extrabold tracking-tight text-[#A6E22E]">
                  {stat.value}
                </p>
                <p className="text-xs font-medium text-white/65">
                  {stat.label}
                </p>
              </div>
              {i < trustStats.length - 1 && (
                <span aria-hidden className="h-6 w-px bg-white/15" />
              )}
            </div>
          ))}
        </motion.div>
      </div>

      {/* Floating glass product cards — desktop only, clearly spaced */}
      {floatingCards.map((card) => {
        const isAdded = addedCard === card.name;
        return (
          <motion.div
            key={card.name}
            style={{ x: cardX, y: cardY }}
            className={`absolute z-20 hidden w-[212px] xl:block ${card.position}`}
          >
            <motion.div
              initial={{ opacity: 0, y: 30, rotate: card.tilt }}
              animate={{ opacity: 1, y: [0, -10, 0], rotate: card.tilt }}
              transition={{
                opacity: {
                  duration: 0.65,
                  delay: 0.4 + card.delay * 0.25,
                  ease: smoothEase,
                },
                y: {
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: card.delay,
                },
              }}
              whileHover={{
                scale: 1.05,
                rotate: 0,
                y: -6,
                transition: { type: "spring", stiffness: 260, damping: 20 },
              }}
            >
              <Card className="gap-0 overflow-hidden rounded-3xl border border-white/20 border-t-white/40 bg-white/10 py-0 text-white shadow-[0_25px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-shadow duration-300 hover:shadow-[0_25px_65px_rgba(166,226,46,0.2)]">
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.image}
                    alt={card.name}
                    className="h-[116px] w-full object-cover"
                  />
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-[#003B2F]/85 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#A6E22E] backdrop-blur-md">
                    {card.tag}
                  </span>
                </div>
                <CardContent className="p-3.5">
                  <p className="truncate text-sm font-bold">{card.name}</p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="font-extrabold text-[#A6E22E]">
                      {card.price}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-white/80">
                      <Star className="h-3.5 w-3.5 fill-[#A6E22E] text-[#A6E22E]" />
                      {card.rating}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleAddCard(card.name)}
                    className={`mt-2.5 w-full rounded-full font-bold transition-all duration-200 active:scale-[0.97] ${
                      isAdded
                        ? "bg-white text-[#003B2F] hover:bg-white"
                        : "bg-[#A6E22E] text-[#003B2F] hover:bg-[#95cf24]"
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="mr-1 h-4 w-4" /> Added
                      </>
                    ) : (
                      <>
                        <Plus className="mr-1 h-4 w-4" /> Add
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        );
      })}

      {/* Seamless Lime marquee */}
      <div className="relative z-10 overflow-hidden bg-[#A6E22E] py-3 text-[#003B2F]">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
          className="flex w-max items-center gap-8 whitespace-nowrap pr-8 text-sm font-extrabold tracking-[0.18em] will-change-transform"
        >
          {[
            ...marqueeItems,
            ...marqueeItems,
            ...marqueeItems,
            ...marqueeItems,
          ].map((item, i) => (
            <span key={i} className="flex items-center gap-8">
              {item}
              <span aria-hidden className="text-base leading-none">
                ✦
              </span>
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
