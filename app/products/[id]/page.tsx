"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Store,
  ShoppingBasket,
  Minus,
  Plus,
  Clock,
  MapPin,
  Tag,
  PackageOpen,
  BadgeCheck,
  Truck,
  ShieldCheck,
  RotateCcw,
  Leaf,
  ChevronRight,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  CreditCard,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/components/CartProvider";
import ProductReviews from "@/components/ProductReviews";
import { API_URL } from "@/lib/api";

type Product = {
  _id: string;
  name: string;
  category: string;
  storeName: string;
  description: string;
  price: number;
  discountPrice?: number | null;
  discountPercent?: number;
  unit: string;
  stock: number;
  image: string;
  offerLabel?: string | null;
  origin?: string | null;
  shelfLife?: string | null;
  tags?: string[];
  managerName?: string;
  soldCount?: number;
};

const servicePerks = [
  { icon: Leaf, title: "100% Fresh", sub: "Quality checked" },
  { icon: Truck, title: "2-Hour Delivery", sub: "Right to your door" },
  { icon: ShieldCheck, title: "Safe Payment", sub: "COD & Online" },
  { icon: RotateCcw, title: "Easy Return", sub: "Hassle-free" },
];

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const id = params?.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    fetch(`${API_URL}/products/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Product | null) => {
        setProduct(data);
        if (data?.category) {
          fetch(
            `${API_URL}/products?category=${encodeURIComponent(data.category)}&limit=5`
          )
            .then((res) => res.json())
            .then((rel) => {
              const items = Array.isArray(rel.products) ? rel.products : [];
              setRelated(items.filter((p: Product) => p._id !== data._id));
            })
            .catch(() => setRelated([]));
        }
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  const unitPrice = product ? (product.discountPrice ?? product.price) : 0;
  const totalPrice = unitPrice * quantity;
  const savingsPerUnit =
    product && product.discountPrice && product.discountPrice < product.price
      ? product.price - product.discountPrice
      : 0;
  const discountPct = product
    ? product.discountPercent && product.discountPercent > 0
      ? product.discountPercent
      : savingsPerUnit > 0
        ? Math.round((savingsPerUnit / product.price) * 100)
        : 0
    : 0;

  const handleAddToCart = async () => {
    if (!product) return;
    await addToCart(product, quantity);
  };

  const handleBuyNow = async () => {
    if (!product) return;
    await addToCart(product, quantity);
    router.push("/dashboard/cart");
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F0] text-[#003B2F]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#003B2F]/60">
          <Link href="/" className="hover:text-[#2FA84F]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/shop" className="hover:text-[#2FA84F]">
            Shop
          </Link>
          {product && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                href={`/shop?category=${encodeURIComponent(product.category)}`}
                className="hover:text-[#2FA84F]"
              >
                {product.category}
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="truncate font-bold text-[#003B2F]">
                {product.name}
              </span>
            </>
          )}
        </nav>

        {loading ? (
          <div className="mt-6 grid grid-cols-1 gap-8 rounded-[2rem] bg-white p-6 shadow-sm lg:grid-cols-2 lg:p-10">
            <div className="h-[420px] animate-pulse rounded-3xl bg-[#003B2F]/10" />
            <div className="space-y-4 py-4">
              <div className="h-7 w-1/3 animate-pulse rounded-xl bg-[#003B2F]/10" />
              <div className="h-12 w-3/4 animate-pulse rounded-xl bg-[#003B2F]/10" />
              <div className="h-24 w-full animate-pulse rounded-2xl bg-[#003B2F]/10" />
              <div className="h-28 w-full animate-pulse rounded-2xl bg-[#003B2F]/10" />
            </div>
          </div>
        ) : !product ? (
          <Card className="mt-8 rounded-3xl border-[#003B2F]/10 bg-white">
            <CardContent className="flex flex-col items-center justify-center py-20 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FAF7F0] text-[#003B2F]/40">
                <PackageOpen className="h-8 w-8" />
              </span>
              <h2 className="mt-4 text-xl font-bold">Product not found</h2>
              <p className="mt-1 text-sm text-[#003B2F]/60">
                This item may have been removed from the store.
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
          <>
            {/* Main Editorial Product Card */}
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mt-6 grid grid-cols-1 gap-8 rounded-[2rem] border border-[#003B2F]/10 bg-white p-5 shadow-[0_20px_60px_rgba(0,59,47,0.06)] sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10"
            >
              {/* Left Column: Image + Quick Perks */}
              <div className="flex flex-col gap-5 lg:col-span-6">
                <div className="relative overflow-hidden rounded-3xl bg-[#FAF7F0] ring-1 ring-[#003B2F]/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-[340px] w-full object-cover sm:h-[460px] lg:h-[500px]"
                  />

                  {discountPct > 0 && (
                    <span className="absolute left-4 top-4 rounded-full bg-[#A6E22E] px-4 py-1.5 text-xs font-extrabold text-[#003B2F] shadow-md">
                      {discountPct}% OFF
                    </span>
                  )}

                  {product.offerLabel && (
                    <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-[#003B2F]/85 px-3.5 py-1.5 text-xs font-bold text-[#A6E22E] backdrop-blur-md">
                      <Sparkles className="h-3.5 w-3.5" />
                      {product.offerLabel}
                    </span>
                  )}
                </div>

                {/* Quick Service Perks */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {servicePerks.map((perk) => {
                    const Icon = perk.icon;
                    return (
                      <div
                        key={perk.title}
                        className="rounded-2xl border border-[#003B2F]/10 bg-[#FAF7F0]/70 p-3 text-center"
                      >
                        <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-[#003B2F] text-[#A6E22E]">
                          <Icon className="h-4 w-4" />
                        </span>
                        <p className="mt-2 text-xs font-bold">{perk.title}</p>
                        <p className="text-[11px] text-[#003B2F]/55">
                          {perk.sub}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Info, Pricing, Store Banner, Actions */}
              <div className="flex flex-col justify-between gap-6 lg:col-span-6">
                <div>
                  {/* Status badges */}
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="rounded-full bg-[#A6E22E]/30 px-3 py-1 text-xs font-bold text-[#003B2F] hover:bg-[#A6E22E]/30">
                      {product.category}
                    </Badge>
                    <Badge
                      className={`rounded-full border-0 px-3 py-1 text-xs font-bold ${
                        product.stock <= 0
                          ? "bg-red-100 text-red-700"
                          : product.stock <= 10
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      <CheckCircle2 className="mr-1 h-3 w-3" />
                      {product.stock <= 0
                        ? "Out of Stock"
                        : product.stock <= 10
                          ? `Only ${product.stock} left`
                          : `In Stock (${product.stock})`}
                    </Badge>
                    {savingsPerUnit > 0 && (
                      <Badge className="rounded-full border-0 bg-[#003B2F] px-3 py-1 text-xs font-bold text-[#A6E22E]">
                        Save ৳{savingsPerUnit} per unit
                      </Badge>
                    )}
                  </div>

                  {/* Title & meta */}
                  <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                    {product.name}
                  </h1>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-[#003B2F]/65">
                    <span className="font-semibold">
                      Pack size:{" "}
                      <span className="text-[#003B2F]">{product.unit}</span>
                    </span>
                    {typeof product.soldCount === "number" &&
                      product.soldCount > 0 && (
                        <>
                          <span>·</span>
                          <span className="font-semibold text-[#2FA84F]">
                            {product.soldCount}+ sold
                          </span>
                        </>
                      )}
                  </div>

                  {/* Pricing Box */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#003B2F]/10 bg-[#FAF7F0] p-5">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#003B2F]/55">
                        Price per {product.unit}
                      </p>
                      <div className="mt-1 flex items-baseline gap-3">
                        <span className="text-4xl font-black text-[#003B2F]">
                          ৳{unitPrice}
                        </span>
                        {savingsPerUnit > 0 && (
                          <span className="text-lg font-medium text-[#003B2F]/40 line-through">
                            ৳{product.price}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#003B2F]/55">
                        Total ({quantity} {quantity === 1 ? "item" : "items"})
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-[#2FA84F]">
                        ৳{totalPrice}
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="mt-5 text-sm leading-relaxed text-[#003B2F]/80">
                    {product.description}
                  </p>

                  {/* Store Partner Banner */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#003B2F] p-4 text-white">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#A6E22E] text-base font-black text-[#003B2F]">
                        {product.storeName.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#A6E22E]">
                          Sold & Fulfilled By
                        </p>
                        <div className="flex items-center gap-1.5">
                          <p className="font-extrabold">{product.storeName}</p>
                          <BadgeCheck className="h-4 w-4 text-[#A6E22E]" />
                        </div>
                        {product.managerName && (
                          <p className="text-[11px] text-white/65">
                            Managed by {product.managerName}
                          </p>
                        )}
                      </div>
                    </div>

                    <Button
                      nativeButton={false}
                      size="sm"
                      variant="outline"
                      className="rounded-full border-white/25 bg-transparent text-xs font-bold text-white hover:border-[#A6E22E] hover:bg-transparent hover:text-[#A6E22E]"
                      render={
                        <Link
                          href={`/stores/${encodeURIComponent(product.storeName)}`}
                        />
                      }
                    >
                      Visit Store
                      <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Quantity + Buttons */}
                <div className="space-y-3 pt-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center rounded-full border border-[#003B2F]/15 bg-[#FAF7F0] p-1">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={product.stock <= 0}
                        aria-label="Decrease quantity"
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#003B2F] shadow-xs hover:bg-[#A6E22E]/30 disabled:opacity-40"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-12 text-center text-base font-extrabold">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((q) =>
                            Math.min(product.stock || 1, q + 1)
                          )
                        }
                        disabled={product.stock <= 0}
                        aria-label="Increase quantity"
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#003B2F] shadow-xs hover:bg-[#A6E22E]/30 disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <Button
                      size="lg"
                      disabled={product.stock <= 0}
                      onClick={handleAddToCart}
                      className="h-12 flex-1 rounded-full bg-[#A6E22E] px-8 text-sm font-bold text-[#003B2F] shadow-[0_12px_28px_rgba(166,226,46,0.35)] hover:bg-[#95cf24]"
                    >
                      <ShoppingBasket className="mr-2 h-4 w-4" />
                      {product.stock <= 0
                        ? "Out of Stock"
                        : `Add to Cart · ৳${totalPrice}`}
                    </Button>
                  </div>

                  {product.stock > 0 && (
                    <Button
                      size="lg"
                      variant="outline"
                      onClick={handleBuyNow}
                      className="h-11 w-full rounded-full border-[#003B2F]/20 bg-white font-bold text-[#003B2F] hover:bg-[#003B2F] hover:text-[#A6E22E]"
                    >
                      <CreditCard className="mr-2 h-4 w-4" />
                      Go to Basket & Checkout
                    </Button>
                  )}
                </div>
              </div>
            </motion.section>

            <ProductReviews product={product} />

            {/* Product Details & Delivery Specifications Grid */}
            <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Specifications */}
              <Card className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm lg:col-span-2">
                <CardContent className="p-6 sm:p-8">
                  <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#2FA84F]">
                    PRODUCT DETAILS
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold">
                    Specifications & Freshness Info
                  </h2>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex items-start gap-3 rounded-2xl bg-[#FAF7F0] p-4">
                      <Tag className="mt-0.5 h-4 w-4 shrink-0 text-[#2FA84F]" />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#003B2F]/55">
                          Category
                        </p>
                        <p className="text-sm font-bold">{product.category}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-2xl bg-[#FAF7F0] p-4">
                      <Store className="mt-0.5 h-4 w-4 shrink-0 text-[#2FA84F]" />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#003B2F]/55">
                          Store Name
                        </p>
                        <p className="text-sm font-bold">{product.storeName}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-2xl bg-[#FAF7F0] p-4">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2FA84F]" />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#003B2F]/55">
                          Origin / Source
                        </p>
                        <p className="text-sm font-bold">
                          {product.origin || "Local Partner Farm"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-2xl bg-[#FAF7F0] p-4">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#2FA84F]" />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#003B2F]/55">
                          Shelf Life
                        </p>
                        <p className="text-sm font-bold">
                          {product.shelfLife || "Fresh daily stock"}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Delivery & Tags */}
              <Card className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm">
                <CardContent className="flex h-full flex-col justify-between p-6 sm:p-8">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#2FA84F]">
                      DELIVERY & TAGS
                    </p>
                    <h2 className="mt-1 text-xl font-extrabold">
                      Care & Shipping
                    </h2>
                    <ul className="mt-4 space-y-2.5 text-sm text-[#003B2F]/75">
                      <li className="flex items-start gap-2">
                        <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#2FA84F]" />
                        Standard 2-hour delivery across Dhaka city.
                      </li>
                      <li className="flex items-start gap-2">
                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2FA84F]" />
                        Free delivery on orders over ৳1,000.
                      </li>
                      <li className="flex items-start gap-2">
                        <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-[#2FA84F]" />
                        Packed hygienically to preserve peak freshness.
                      </li>
                    </ul>
                  </div>

                  {product.tags && product.tags.length > 0 && (
                    <div className="mt-6 border-t border-[#003B2F]/10 pt-4">
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#003B2F]/55">
                        Tags
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {product.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-[#FAF7F0] px-3 py-1 text-xs font-semibold text-[#003B2F]/75"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>

            {/* Related Products */}
            {related.length > 0 && (
              <section className="mt-16">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
                      YOU MAY ALSO LIKE
                    </p>
                    <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                      More in {product.category}
                    </h2>
                  </div>
                  <Link
                    href={`/shop?category=${encodeURIComponent(product.category)}`}
                    className="inline-flex items-center gap-1 text-sm font-bold text-[#003B2F] hover:text-[#2FA84F]"
                  >
                    View all <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {related.slice(0, 4).map((item, i) => (
                    <motion.div
                      key={item._id}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.35, delay: i * 0.05 }}
                      whileHover={{ y: -5 }}
                    >
                      <Link href={`/products/${item._id}`}>
                        <Card className="group flex h-full flex-col gap-0 overflow-hidden rounded-3xl border-[#003B2F]/10 bg-white py-0 shadow-sm transition-shadow hover:shadow-[0_18px_40px_rgba(0,59,47,0.1)]">
                          <div className="relative h-44 overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            {item.discountPercent && item.discountPercent > 0 ? (
                              <span className="absolute left-3 top-3 rounded-full bg-[#A6E22E] px-2.5 py-0.5 text-[11px] font-extrabold text-[#003B2F]">
                                {item.discountPercent}% OFF
                              </span>
                            ) : null}
                          </div>
                          <CardContent className="p-4">
                            <p className="text-[11px] font-semibold text-[#003B2F]/55">
                              {item.storeName} · {item.unit}
                            </p>
                            <h3 className="mt-0.5 truncate font-bold">
                              {item.name}
                            </h3>
                            <div className="mt-2 flex items-baseline gap-2">
                              <span className="text-base font-extrabold text-[#003B2F]">
                                ৳{item.discountPrice ?? item.price}
                              </span>
                              {item.discountPrice && (
                                <span className="text-xs text-[#003B2F]/40 line-through">
                                  ৳{item.price}
                                </span>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
