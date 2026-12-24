import { ShoppingBasket } from "lucide-react";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex min-h-screen w-full flex-col items-center justify-center bg-[#FAF7F0] px-4 text-[#003B2F]">
      <div className="relative flex h-20 w-20 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#A6E22E]/40" />
        <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-[#003B2F] text-[#A6E22E] shadow-lg">
          <ShoppingBasket className="h-8 w-8 animate-pulse" strokeWidth={2.3} />
        </span>
      </div>
      <p className="mt-5 text-lg font-extrabold tracking-tight">
        Green<span className="text-[#2FA84F]">Basket</span>
      </p>
      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#003B2F]/55">
        Loading fresh groceries…
      </p>
    </div>
  );
}
