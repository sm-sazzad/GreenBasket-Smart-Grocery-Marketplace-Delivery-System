import Link from "next/link";
import { Home, ShoppingBag, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-[#FAF7F0] px-4 py-16 text-[#003B2F]">
      <div className="w-full max-w-lg rounded-3xl border border-[#003B2F]/10 bg-white p-10 text-center shadow-[0_20px_50px_rgba(0,59,47,0.08)]">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#A6E22E] text-[#003B2F]">
          <SearchX className="h-8 w-8" />
        </span>
        <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
          ERROR 404
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm text-[#003B2F]/65">
          The page you are looking for doesn&apos;t exist or may have been moved.
          Let&apos;s get you back to fresh groceries.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#003B2F] px-6 text-sm font-bold text-white transition hover:bg-[#00503f]"
          >
            <Home className="h-4 w-4" />
            Go Home
          </Link>
          <Link
            href="/shop"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#A6E22E] px-6 text-sm font-bold text-[#003B2F] transition hover:bg-[#95cf24]"
          >
            <ShoppingBag className="h-4 w-4" />
            Browse Shop
          </Link>
        </div>
      </div>
    </main>
  );
}
