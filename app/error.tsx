"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log technical details for developers only
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-[#FAF7F0] px-4 py-16 text-[#003B2F]">
      <div className="w-full max-w-lg rounded-3xl border border-[#003B2F]/10 bg-white p-10 text-center shadow-[0_20px_50px_rgba(0,59,47,0.08)]">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-red-600">
          <AlertTriangle className="h-8 w-8" />
        </span>
        <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.2em] text-red-600">
          OOPS! SOMETHING WENT WRONG
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          We hit a small bump
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#003B2F]/70">
          Sorry for the inconvenience! Something didn&apos;t load properly on
          our end. Please try again in a moment, or head back to the homepage to
          keep shopping.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#A6E22E] px-6 text-sm font-bold text-[#003B2F] transition hover:bg-[#95cf24]"
          >
            <RotateCcw className="h-4 w-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#003B2F] px-6 text-sm font-bold text-white transition hover:bg-[#00503f]"
          >
            <Home className="h-4 w-4" />
            Go Home
          </Link>
        </div>
      </div>
    </main>
  );
}
