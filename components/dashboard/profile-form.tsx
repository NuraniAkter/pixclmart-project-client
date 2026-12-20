"use client";

import { useEffect, useState } from "react";
import { Image as ImageIcon, Lock, Mail, Phone, Save, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { initials } from "@/lib/format";
import type { AppUser } from "@/lib/types";
import { useAuth } from "@/components/providers/auth-provider";
import { StatusBadge } from "@/components/dashboard/ui";

export function ProfileForm() {
  const { user, refreshProfile } = useAuth();
  const [form, setForm] = useState({ name: "", image: "", phone: "", bio: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || "",
      image: user.image || "",
      phone: user.phone || "",
      bio: user.bio || "",
    });
  }, [user]);

  if (!user) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.name.trim().length < 2) {
      setError("Name must be at least 2 characters");
      return;
    }
    if (form.image.trim() && !/^https?:\/\//i.test(form.image.trim())) {
      setError("Profile photo must be a valid URL starting with http(s)://");
      return;
    }
    setSaving(true);
    try {
      await apiFetch<AppUser>("/users/me", {
        method: "PATCH",
        body: {
          name: form.name.trim(),
          image: form.image.trim(),
          phone: form.phone.trim(),
          bio: form.bio.trim(),
        },
      });
      await refreshProfile();
      toast.success("Profile updated successfully");
    } catch (err: any) {
      setError(err.message || "Could not update profile");
      toast.error(err.message || "Could not update profile");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <form onSubmit={handleSubmit} className="pixel-card p-6 sm:p-7">
        <h2 className="text-lg font-bold">Personal Information</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Update how you appear across PixelMart. Your role and account status are
          managed by administrators and cannot be edited here.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="profile-name">
              Full Name
            </label>
            <div className="relative">
              <UserIcon className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="profile-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="field-input pl-10"
                placeholder="Your full name"
              />
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="profile-phone">
              Phone <span className="normal-case opacity-70">(optional)</span>
            </label>
            <div className="relative">
              <Phone className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="profile-phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="field-input pl-10"
                placeholder="+1 555 000 0000"
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="profile-email">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="profile-email"
                value={user.email}
                readOnly
                disabled
                className="field-input pl-10"
              />
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Your login email cannot be changed here.
            </p>
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="profile-image">
              Profile Photo URL
            </label>
            <div className="relative">
              <ImageIcon className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="profile-image"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className="field-input pl-10"
                placeholder="https://example.com/avatar.jpg"
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="profile-bio">
              Bio <span className="normal-case opacity-70">(shown on your public seller profile)</span>
            </label>
            <textarea
              id="profile-bio"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="field-textarea"
              placeholder="Tell buyers about yourself, your craft and what you create..."
              maxLength={1000}
            />
            <p className="mt-1 text-right text-[11px] text-muted-foreground">
              {form.bio.length}/1000
            </p>
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary mt-5">
          <Save className="size-4" /> {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>

      <aside className="space-y-4">
        <div className="pixel-card p-6 text-center">
          {form.image && /^https?:\/\//i.test(form.image.trim()) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={form.image}
              alt={form.name}
              className="mx-auto size-24 rounded-3xl object-cover shadow-lg"
            />
          ) : (
            <span className="mx-auto flex size-24 items-center justify-center rounded-3xl bg-primary/10 text-2xl font-black text-primary">
              {initials(form.name || user.name)}
            </span>
          )}
          <h3 className="mt-4 text-lg font-bold">{form.name || user.name}</h3>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <StatusBadge status={user.role} />
            <StatusBadge status={user.status} />
          </div>
        </div>
        <div className="rounded-2xl border border-border/70 bg-muted/40 p-5 text-sm">
          <p className="flex items-center gap-2 font-semibold">
            <Lock className="size-4 text-primary" /> Account Permissions
          </p>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground">
            <li>
              <span className="font-semibold text-foreground">Role:</span>{" "}
              {user.role} — assigned by PixelMart administrators.
            </li>
            <li>
              <span className="font-semibold text-foreground">Status:</span>{" "}
              {user.status === "active" ? "Active" : "Blocked"} — managed by admins.
            </li>
            {user.role === "Buyer" && (
              <li>
                Want to sell? Submit a seller application from the{" "}
                <a href="/become-seller" className="font-semibold text-primary hover:underline">
                  Become a Seller
                </a>{" "}
                page.
              </li>
            )}
          </ul>
        </div>
      </aside>
    </div>
  );
}
