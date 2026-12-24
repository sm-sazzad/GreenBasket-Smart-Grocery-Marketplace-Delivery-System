"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  User,
  Mail,
  ShieldCheck,
  Upload,
  Loader2,
  Save,
  BadgeCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { authClient, useSession } from "@/lib/auth-client";
import { uploadImage } from "@/lib/upload-image";

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const user = session?.user;
  const role = (user as { role?: string } | undefined)?.role || "Normal User";

  const [nameInput, setNameInput] = useState<string | null>(null);
  const [imageInput, setImageInput] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const name = nameInput ?? user?.name ?? "";
  const image = imageInput ?? user?.image ?? "";

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const url = await uploadImage(file, "greenbasket/users");
      setImageInput(url);
      toast.success("Photo uploaded! Click Save Changes to apply.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to upload photo."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (uploading) {
      toast.error("Please wait for the photo upload to finish.");
      return;
    }

    if (!name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }

    setSaving(true);
    const { error } = await authClient.updateUser({
      name: name.trim(),
      image: image || undefined,
    });
    setSaving(false);

    if (error) {
      toast.error(error.message || "Failed to update profile.");
      return;
    }

    toast.success("Profile updated successfully!");
    router.refresh();
  };

  if (isPending) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="h-44 animate-pulse rounded-3xl bg-[#003B2F]/10" />
        <div className="h-80 animate-pulse rounded-3xl bg-[#003B2F]/10" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
          ACCOUNT SETTINGS
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-[#003B2F]/65">
          View and update your personal information and profile photo.
        </p>
      </div>

      {/* Branded Profile Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-[#003B2F] p-6 text-white shadow-sm sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#A6E22E]/20 blur-3xl"
        />

        <div className="relative z-10 flex flex-col items-center gap-5 sm:flex-row">
          <div className="relative">
            <Avatar className="h-24 w-24 ring-4 ring-[#A6E22E]">
              <AvatarImage src={image || undefined} alt={name} />
              <AvatarFallback className="bg-[#A6E22E] text-3xl font-black text-[#003B2F]">
                {(name || "U").charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <label
              htmlFor="profile-photo-upload"
              title="Change photo"
              className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#A6E22E] text-[#003B2F] shadow-md transition hover:bg-[#95cf24]"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
            </label>
            <input
              id="profile-photo-upload"
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              disabled={uploading}
              className="hidden"
            />
          </div>

          <div className="text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h2 className="text-2xl font-extrabold tracking-tight">
                {name || "GreenBasket User"}
              </h2>
              <BadgeCheck className="h-5 w-5 text-[#A6E22E]" />
            </div>
            <p className="mt-1 text-sm text-white/75">{user?.email}</p>
            <Badge className="mt-3 rounded-full border-0 bg-[#A6E22E] px-3 py-1 text-xs font-extrabold text-[#003B2F] hover:bg-[#A6E22E]">
              {role}
            </Badge>
          </div>
        </div>
      </div>

      {/* Cardless Clean Edit Form */}
      <form onSubmit={handleSave} className="space-y-5 pt-2">
        <div>
          <label
            htmlFor="profile-name"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75"
          >
            Full Name
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#003B2F]/45" />
            <Input
              id="profile-name"
              value={name}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Your full name"
              className="h-12 rounded-2xl border-[#003B2F]/15 bg-white pl-11 shadow-[0_2px_10px_rgba(0,59,47,0.03)]"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#003B2F]/40" />
              <Input
                value={user?.email || ""}
                disabled
                className="h-12 rounded-2xl border-[#003B2F]/10 bg-white/60 pl-11 text-[#003B2F]/60"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/75">
              Account Role
            </label>
            <div className="relative">
              <ShieldCheck className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2FA84F]" />
              <Input
                value={role}
                disabled
                className="h-12 rounded-2xl border-[#003B2F]/10 bg-white/60 pl-11 font-semibold text-[#003B2F]/75"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            disabled={saving || uploading}
            className="h-12 rounded-full bg-[#A6E22E] px-8 font-bold text-[#003B2F] shadow-[0_10px_25px_rgba(166,226,46,0.3)] hover:bg-[#95cf24]"
          >
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
