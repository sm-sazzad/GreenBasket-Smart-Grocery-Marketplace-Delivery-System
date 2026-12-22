import Link from "next/link";
import { ShoppingBasket, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto bg-[#003B2F] text-white">
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A6E22E] text-[#003B2F]">
                <ShoppingBasket className="h-5 w-5" strokeWidth={2.4} />
              </span>
              <span className="text-xl font-extrabold tracking-tight">
                Green<span className="text-[#A6E22E]">Basket</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              Smart grocery marketplace connecting local farms & neighborhood
              stores with your kitchen in 2 hours.
            </p>

            {/* Social icons including the new X logo */}
            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:border-[#A6E22E] hover:text-[#A6E22E]"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="h-4 w-4 fill-current"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-xs font-bold text-white/80 transition hover:border-[#A6E22E] hover:text-[#A6E22E]"
              >
                f
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-xs font-bold text-white/80 transition hover:border-[#A6E22E] hover:text-[#A6E22E]"
              >
                IG
              </a>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#A6E22E]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link href="/" className="transition hover:text-[#A6E22E]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="transition hover:text-[#A6E22E]">
                  Shop Groceries
                </Link>
              </li>
              <li>
                <Link href="/deals" className="transition hover:text-[#A6E22E]">
                  Special Offers
                </Link>
              </li>
              <li>
                <Link href="/stores" className="transition hover:text-[#A6E22E]">
                  Local Stores
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#A6E22E]">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link href="/login" className="transition hover:text-[#A6E22E]">
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="transition hover:text-[#A6E22E]"
                >
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/cart"
                  className="transition hover:text-[#A6E22E]"
                >
                  My Basket
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="transition hover:text-[#A6E22E]"
                >
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#A6E22E]">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#A6E22E]" />
                Dhanmondi, Dhaka 1209
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#A6E22E]" />
                +880 1700-000000
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#A6E22E]" />
                support@greenbasket.com
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row">
          <p>© {new Date().getFullYear()} GreenBasket. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/about" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/about" className="hover:text-white">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
