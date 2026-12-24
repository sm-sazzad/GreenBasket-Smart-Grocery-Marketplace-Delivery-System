import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function FailPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF7F0] px-4 py-12 text-[#003B2F]">
      <div className="w-full max-w-md rounded-3xl border border-[#003B2F]/10 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600">
          <AlertTriangle className="h-9 w-9" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold">Payment Failed</h1>
        <p className="mt-2 text-sm text-[#003B2F]/65">
          Something went wrong while processing your payment. Please try again.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/dashboard/checkout"
            className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#A6E22E] text-sm font-bold text-[#003B2F] hover:bg-[#95cf24]"
          >
            <RotateCcw className="h-4 w-4" />
            Try Again
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-[#003B2F]/20 text-sm font-bold text-[#003B2F] hover:bg-[#FAF7F0]"
          >
            <Home className="h-4 w-4" />
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
