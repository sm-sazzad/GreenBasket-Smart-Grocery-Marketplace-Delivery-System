"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ShoppingBasket,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AuthVisualPanel from "@/components/AuthVisualPanel";
import { signIn } from "@/lib/auth-client";

function LoginContent() {
  const searchParams = useSearchParams();
  const rawCallback = searchParams.get("callbackUrl") || "";
  // Only allow safe internal paths (prevents open redirects like https://evil.com)
  const callbackUrl =
    rawCallback.startsWith("/") && !rawCallback.startsWith("//")
      ? rawCallback
      : "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await signIn.email({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (error) {
      toast.error(error.message || "Invalid email or password.");
      return;
    }

    toast.success("Welcome back to GreenBasket!");
    window.location.href = callbackUrl;
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: callbackUrl,
    });

    if (error) {
      setLoading(false);
      toast.error(error.message || "Google login failed.");
    }
  };

  const handleForgotPassword = () => {
    if (!email.trim()) {
      toast.error("Please enter your email address first.");
      return;
    }
    toast.info(`Password reset is not enabled yet for ${email.trim()}.`);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#003B2F] lg:grid lg:h-screen lg:grid-cols-2">
      {/* Left 50%: Dark green visual panel */}
      <AuthVisualPanel
        eyebrow="100% FRESH DAILY"
        headline="Welcome back to"
        description="Sign in to track your live deliveries, manage your basket, and get farm-fresh groceries from trusted local stores."
        image="https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1000&auto=format&fit=crop"
        imageAlt="Fresh groceries"
        floatingLabel="Delivery"
        floatingValue="Under 2 hrs"
        quote="Vegetables always arrive crisp and on time. Weekly shopping takes 5 minutes now."
        quoteAuthor="Nusrat J. · Dhaka"
      />

      {/* Right 50%: Cardless clean editorial form */}
      <div className="flex min-h-screen items-center justify-center px-6 py-10 sm:px-12 lg:min-h-0">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-[440px]"
        >
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 lg:hidden"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A6E22E] text-[#003B2F]">
              <ShoppingBasket className="h-5 w-5" strokeWidth={2.4} />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-[#003B2F]">
              Green<span className="text-[#2FA84F]">Basket</span>
            </span>
          </Link>

          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
            SIGN IN
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Welcome back
          </h2>
          <p className="mt-2 text-sm text-[#003B2F]/65">
            Enter your credentials to access your GreenBasket account.
          </p>

          <form onSubmit={handleLogin} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#003B2F]/45" />
                <Input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-12 rounded-2xl border-[#003B2F]/15 bg-white pl-11 text-sm shadow-[0_2px_10px_rgba(0,59,47,0.03)] focus-visible:ring-[#2FA84F]"
                  required
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="text-xs font-bold uppercase tracking-wider text-[#003B2F]/75"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs font-semibold text-[#2FA84F] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#003B2F]/45" />
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-12 rounded-2xl border-[#003B2F]/15 bg-white pl-11 pr-11 text-sm shadow-[0_2px_10px_rgba(0,59,47,0.03)] focus-visible:ring-[#2FA84F]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#003B2F]/50 hover:text-[#003B2F]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="mt-2 h-12 w-full rounded-full bg-[#A6E22E] text-sm font-bold text-[#003B2F] shadow-[0_12px_30px_rgba(166,226,46,0.35)] transition hover:bg-[#95cf24]"
            >
              {loading ? "Signing in..." : "Login"}
              {!loading && <ArrowRight className="ml-1.5 h-4 w-4" />}
            </Button>
          </form>

          <div className="my-7 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#003B2F]/12" />
            <span className="text-xs font-medium text-[#003B2F]/50">
              or continue with
            </span>
            <span className="h-px flex-1 bg-[#003B2F]/12" />
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={handleGoogleLogin}
            className="h-12 w-full rounded-full border-[#003B2F]/15 bg-white font-semibold text-[#003B2F] shadow-[0_2px_10px_rgba(0,59,47,0.03)] hover:bg-[#003B2F]/5"
          >
            <svg viewBox="0 0 24 24" className="mr-2 h-4 w-4" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.5 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
              />
            </svg>
            Continue with Google
          </Button>

          <p className="mt-7 text-center text-sm text-[#003B2F]/70">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-bold text-[#003B2F] underline decoration-[#A6E22E] decoration-2 underline-offset-4 hover:text-[#2FA84F]"
            >
              Register
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF7F0] text-sm font-bold text-[#003B2F]">
          Loading...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
