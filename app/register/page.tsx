"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ShoppingBasket,
  User,
  Mail,
  Upload,
  Loader2,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Check,
  X,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AuthVisualPanel from "@/components/AuthVisualPanel";
import { signIn, signUp } from "@/lib/auth-client";
import { uploadImage } from "@/lib/upload-image";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"Normal User" | "Store Manager">(
    "Normal User"
  );
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasMinLength = password.length >= 6;

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    try {
      const url = await uploadImage(file, "greenbasket/users");
      setPhotoUrl(url);
      toast.success("Photo uploaded successfully.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to upload photo."
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (uploadingPhoto) {
      toast.error("Please wait for your photo upload to finish.");
      return;
    }

    if (!hasUpper || !hasLower || !hasMinLength) {
      toast.error(
        "Password must be at least 6 characters with uppercase and lowercase letters."
      );
      return;
    }

    setLoading(true);

    const { error } = await signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
      image: photoUrl || undefined,
      role,
    });

    setLoading(false);

    if (error) {
      toast.error(error.message || "Registration failed. Please try again.");
      return;
    }

    toast.success("Account created! Please sign in.");
    router.push("/login");
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: "/",
    });

    if (error) {
      setLoading(false);
      toast.error(error.message || "Google sign-in failed.");
    }
  };

  const rules = [
    { label: "At least 1 uppercase letter", ok: hasUpper },
    { label: "At least 1 lowercase letter", ok: hasLower },
    { label: "Minimum 6 characters", ok: hasMinLength },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#003B2F] lg:grid lg:min-h-screen lg:grid-cols-2">
      {/* Left 50%: Dark green visual panel */}
      <AuthVisualPanel
        eyebrow="JOIN GREENBASKET"
        headline="Start shopping"
        description="Join as a Customer to shop farm-fresh produce, or sign up as a Store Manager to manage your store inventory and orders."
        image="https://images.unsplash.com/photo-1488459716781-31db52582fe9?q=80&w=1000&auto=format&fit=crop"
        imageAlt="Fresh produce"
        floatingLabel="Active Stores"
        floatingValue="50+ Local"
        quote="Managing our neighborhood store orders and inventory has never been this effortless."
        quoteAuthor="Tanvir A. · Store Partner"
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
            GET STARTED
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Create an account
          </h2>
          <p className="mt-2 text-sm text-[#003B2F]/65">
            Fill in your details to join GreenBasket.
          </p>

          <form onSubmit={handleRegister} className="mt-6 space-y-4">
            {/* Role selection */}
            <div>
              <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
                Select Role
              </span>
              <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#003B2F]/10 bg-white p-1 shadow-[0_2px_10px_rgba(0,59,47,0.03)]">
                {(["Normal User", "Store Manager"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setRole(item)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
                      role === item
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
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-name"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#003B2F]/45" />
                <Input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="h-11 rounded-2xl border-[#003B2F]/15 bg-white pl-11 text-sm shadow-[0_2px_10px_rgba(0,59,47,0.03)] focus-visible:ring-[#2FA84F]"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#003B2F]/45" />
                <Input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 rounded-2xl border-[#003B2F]/15 bg-white pl-11 text-sm shadow-[0_2px_10px_rgba(0,59,47,0.03)] focus-visible:ring-[#2FA84F]"
                  required
                />
              </div>
            </div>

            {/* Profile Photo Upload (Cloudinary) */}
            <div>
              <label
                htmlFor="reg-photo"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75"
              >
                Profile Photo
              </label>
              <label
                htmlFor="reg-photo"
                className="flex h-14 cursor-pointer items-center justify-between gap-3 rounded-2xl border border-dashed border-[#003B2F]/25 bg-white px-4 shadow-[0_2px_10px_rgba(0,59,47,0.03)] transition hover:border-[#2FA84F]"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {photoUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={photoUrl}
                      alt="Profile preview"
                      className="h-10 w-10 shrink-0 rounded-full border-2 border-[#A6E22E] object-cover object-top"
                    />
                  ) : (
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FAF7F0] text-[#003B2F]/70">
                      {uploadingPhoto ? (
                        <Loader2 className="h-4 w-4 animate-spin text-[#2FA84F]" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                    </span>
                  )}
                  <span className="truncate text-sm text-[#003B2F]/70">
                    {uploadingPhoto
                      ? "Uploading photo..."
                      : photoUrl
                        ? "Photo uploaded — click to change"
                        : "Choose an image to upload"}
                  </span>
                </div>
                <span className="shrink-0 rounded-full bg-[#FAF7F0] px-3 py-1 text-xs font-bold text-[#003B2F]">
                  Browse
                </span>
                <input
                  id="reg-photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  disabled={uploadingPhoto}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#003B2F]/45" />
                <Input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 rounded-2xl border-[#003B2F]/15 bg-white pl-11 pr-11 text-sm shadow-[0_2px_10px_rgba(0,59,47,0.03)] focus-visible:ring-[#2FA84F]"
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

              {password.length > 0 && (
                <ul className="mt-2.5 space-y-1 rounded-2xl border border-[#003B2F]/10 bg-white p-3 text-xs">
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
              disabled={loading || uploadingPhoto}
              className="mt-2 h-12 w-full rounded-full bg-[#A6E22E] text-sm font-bold text-[#003B2F] shadow-[0_12px_30px_rgba(166,226,46,0.35)] transition hover:bg-[#95cf24]"
            >
              {loading ? "Creating account..." : "Register"}
              {!loading && <ArrowRight className="ml-1.5 h-4 w-4" />}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#003B2F]/12" />
            <span className="text-xs font-medium text-[#003B2F]/50">
              or continue with
            </span>
            <span className="h-px flex-1 bg-[#003B2F]/12" />
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={loading || uploadingPhoto}
            onClick={handleGoogleLogin}
            className="h-11 w-full rounded-full border-[#003B2F]/15 bg-white font-semibold text-[#003B2F] shadow-[0_2px_10px_rgba(0,59,47,0.03)] hover:bg-[#003B2F]/5"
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
