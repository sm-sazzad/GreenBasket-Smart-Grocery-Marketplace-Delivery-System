"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ShoppingBasket,
  User,
  Mail,
  Image as ImageIcon,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Check,
  X,
  Leaf,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Role = "Normal User" | "Store Manager";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("Normal User");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasMinLength = password.length >= 6;
  const isPasswordValid = hasUpper && hasLower && hasMinLength;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!name.trim() || !email.trim()) {
      setError("Please fill in your name and email.");
      return;
    }

    if (!isPasswordValid) {
      setError(
        "Password must be at least 6 characters and include both uppercase and lowercase letters."
      );
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setInfo("Account created! Redirecting to login...");
      setTimeout(() => router.push("/login"), 900);
    }, 500);
  };

  const rules = [
    { label: "At least 1 uppercase letter", ok: hasUpper },
    { label: "At least 1 lowercase letter", ok: hasLower },
    { label: "Minimum 6 characters", ok: hasMinLength },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#003B2F] lg:grid lg:grid-cols-12">
      {/* Left dark green visual panel (Figma split-screen) */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#003B2F] p-10 text-white lg:col-span-5 lg:flex">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#A6E22E]/15 blur-[90px]" />

        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A6E22E] text-[#003B2F]">
              <ShoppingBasket className="h-5 w-5" strokeWidth={2.4} />
            </span>
            <span className="text-xl font-extrabold tracking-tight">
              Green<span className="text-[#A6E22E]">Basket</span>
            </span>
          </Link>

          <div className="mt-14">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A6E22E]/35 bg-white/5 px-3.5 py-1 text-xs font-bold tracking-[0.18em] text-[#A6E22E]">
              <Leaf className="h-3.5 w-3.5" />
              JOIN GREENBASKET
            </span>
            <h1 className="mt-5 text-6xl font-black tracking-tight text-[#A6E22E] xl:text-7xl">
              FRESH
            </h1>
            <p className="mt-3 max-w-sm text-base leading-relaxed text-white/75">
              Create an account as a Customer to shop fresh groceries, or join
              as a Store Manager to manage your store inventory and orders.
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-8 overflow-hidden rounded-3xl ring-1 ring-white/15">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1488459716781-31db52582fe9?q=80&w=1000&auto=format&fit=crop"
            alt="Fresh produce"
            className="h-64 w-full object-cover"
          />
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8 lg:col-span-7">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-md rounded-3xl border border-[#003B2F]/10 bg-white p-7 shadow-[0_20px_60px_rgba(0,59,47,0.08)] sm:p-9"
        >
          {/* Mobile logo */}
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 lg:hidden"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A6E22E] text-[#003B2F]">
              <ShoppingBasket className="h-5 w-5" strokeWidth={2.4} />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-[#003B2F]">
              Green<span className="text-[#2FA84F]">Basket</span>
            </span>
          </Link>

          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Create an account
          </h2>
          <p className="mt-1.5 text-sm text-[#003B2F]/65">
            Fill in your details to get started with GreenBasket.
          </p>

          {error && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}
          {info && (
            <div className="mt-5 rounded-2xl border border-[#2FA84F]/30 bg-[#A6E22E]/15 px-4 py-3 text-xs font-semibold text-[#003B2F]">
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {/* Role selection */}
            <div>
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/70">
                Select Role
              </span>
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#FAF7F0] p-1">
                {(["Normal User", "Store Manager"] as Role[]).map((item) => {
                  const active = role === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setRole(item)}
                      className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
                        active
                          ? "bg-[#003B2F] text-[#A6E22E] shadow-sm"
                          : "text-[#003B2F]/70 hover:text-[#003B2F]"
                      }`}
                    >
                      {item === "Store Manager" ? (
                        <Store className="h-3.5 w-3.5" />
                      ) : (
                        <User className="h-3.5 w-3.5" />
                      )}
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-name"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/70"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#003B2F]/45" />
                <Input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="h-11 rounded-xl border-[#003B2F]/15 bg-[#FAF7F0]/50 pl-10 text-sm focus-visible:ring-[#2FA84F]"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/70"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#003B2F]/45" />
                <Input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 rounded-xl border-[#003B2F]/15 bg-[#FAF7F0]/50 pl-10 text-sm focus-visible:ring-[#2FA84F]"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-photo"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/70"
              >
                Photo URL
              </label>
              <div className="relative">
                <ImageIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#003B2F]/45" />
                <Input
                  id="reg-photo"
                  type="url"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                  className="h-11 rounded-xl border-[#003B2F]/15 bg-[#FAF7F0]/50 pl-10 text-sm focus-visible:ring-[#2FA84F]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/70"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#003B2F]/45" />
                <Input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 rounded-xl border-[#003B2F]/15 bg-[#FAF7F0]/50 pl-10 pr-10 text-sm focus-visible:ring-[#2FA84F]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#003B2F]/50 hover:text-[#003B2F]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              {/* Password validation rules */}
              {password.length > 0 && (
                <ul className="mt-2.5 space-y-1 rounded-xl bg-[#FAF7F0] p-3 text-xs">
                  {rules.map((r) => (
                    <li
                      key={r.label}
                      className={`flex items-center gap-1.5 font-medium ${
                        r.ok ? "text-[#2FA84F]" : "text-[#003B2F]/55"
                      }`}
                    >
                      {r.ok ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <X className="h-3.5 w-3.5" />
                      )}
                      {r.label}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="mt-2 h-11 w-full rounded-full bg-[#A6E22E] text-sm font-bold text-[#003B2F] shadow-[0_10px_25px_rgba(166,226,46,0.3)] hover:bg-[#95cf24]"
            >
              {loading ? "Creating account..." : "Register"}
              {!loading && <ArrowRight className="ml-1.5 h-4 w-4" />}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#003B2F]/10" />
            <span className="text-xs font-medium text-[#003B2F]/50">
              or continue with
            </span>
            <span className="h-px flex-1 bg-[#003B2F]/10" />
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              setInfo("Google Social Login will connect with BetterAuth.")
            }
            className="h-11 w-full rounded-full border-[#003B2F]/15 bg-white font-semibold text-[#003B2F] hover:bg-[#FAF7F0]"
          >
            <svg viewBox="0 0 24 24" className="mr-2 h-4 w-4" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.5 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
              />
            </svg>
            Continue with Google
          </Button>

          <p className="mt-6 text-center text-sm text-[#003B2F]/70">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-bold text-[#003B2F] underline decoration-[#A6E22E] decoration-2 underline-offset-4 hover:text-[#2FA84F]"
            >
              Login
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
