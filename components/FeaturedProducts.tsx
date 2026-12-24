"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ShoppingBasket, Store, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/components/CartProvider";
import { API_URL } from "@/lib/api";

type Product = {
  _id: string;
  name: string;
  category: string;
  storeName: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  discountPercent?: number;
  stock: number;
  image: string;
  offerLabel?: string | null;
};

export default function FeaturedProducts() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/products?featured=true&limit=8`)
      .then((res) => res.json())
      .then((data) => setProducts(Array.isArray(data.products) ? data.products : []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="bg-white py-20 text-[#003B2F]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
              <Sparkles className="h-3.5 w-3.5" />
              FEATURED PRODUCTS
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Tonight&apos;s finest picks
            </h2>
          </div>

          <Button
            nativeButton={false}
            variant="outline"
            className="w-fit rounded-full border-[#003B2F]/20 font-bold text-[#003B2F] hover:border-[#2FA84F] hover:bg-[#FAF7F0]"
            render={<Link href="/shop" />}
          >
            View All Products <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
        </motion.div>

        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-96 animate-pulse rounded-3xl bg-[#003B2F]/10"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <p className="mt-10 text-sm text-[#003B2F]/60">
            No featured products available yet.
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, i) => {
              const outOfStock = product.stock <= 0;
              const discountPct =
                product.discountPercent && product.discountPercent > 0
                  ? product.discountPercent
                  : product.discountPrice && product.discountPrice < product.price
                    ? Math.round(
                        ((product.price - product.discountPrice) /
                          product.price) *
                          100
                      )
                    : 0;

              return (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: i * 0.05 }}
                  whileHover={{ y: -6 }}
                >
                  <Card className="group flex h-full flex-col gap-0 overflow-hidden rounded-3xl border-[#003B2F]/10 bg-[#FAF7F0]/50 py-0 shadow-sm transition-shadow duration-300 hover:shadow-[0_20px_45px_rgba(0,59,47,0.1)]">
                    <Link
                      href={`/products/${product._id}`}
                      className="relative block h-52 overflow-hidden"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />

                      {discountPct > 0 && (
                        <span className="absolute left-3 top-3 rounded-full bg-[#A6E22E] px-2.5 py-1 text-[11px] font-extrabold text-[#003B2F]">
                          {discountPct}% OFF
                        </span>
                      )}

                      <Badge
                        className={`absolute right-3 top-3 border-0 text-[11px] font-bold ${
                          outOfStock
                            ? "bg-red-100 text-red-700"
                            : "bg-white/90 text-[#003B2F]"
                        }`}
                      >
                        {outOfStock ? "Out of Stock" : "In Stock"}
                      </Badge>
                    </Link>

                    <CardContent className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#2FA84F]">
                          {product.category}
                        </p>
                        <Link href={`/products/${product._id}`}>
                          <h3 className="mt-1 truncate text-lg font-bold transition hover:text-[#2FA84F]">
                            {product.name}
                          </h3>
                        </Link>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-[#003B2F]/60">
                          <Store className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{product.storeName}</span>
                          <span>·</span>
                          <span className="shrink-0">{product.unit}</span>
                        </p>
                      </div>

                      <div className="mt-4">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-extrabold text-[#003B2F]">
                            ৳{product.discountPrice ?? product.price}
                          </span>
                          {product.discountPrice && (
                            <span className="text-xs font-medium text-[#003B2F]/45 line-through">
                              ৳{product.price}
                            </span>
                          )}
                        </div>

                        <Button
                          disabled={outOfStock}
                          onClick={() => addToCart(product)}
                          className="mt-3.5 h-10 w-full rounded-full bg-[#003B2F] text-sm font-bold text-[#A6E22E] hover:bg-[#00503f]"
                        >
                          <ShoppingBasket className="mr-1.5 h-4 w-4" />
                          {outOfStock ? "Out of Stock" : "Add to Cart"}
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
