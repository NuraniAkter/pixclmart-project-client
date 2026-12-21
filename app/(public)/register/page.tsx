"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Image as ImageIcon, Lock, Mail, User } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/app/lib/auth-client";
import { apiFetch, clearTokenCache } from "@/lib/api";
import { authErrorMessage } from "@/lib/auth-error";
import { BrandLogo } from "@/components/brand-logo";
import { GoogleIcon } from "@/components/google-icon";
import { PixelLoader } from "@/components/pixel-loader";
import { dashboardPath } from "@/lib/format";
import type { AppUser } from "@/lib/types";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "";
  const [form, setForm] = useState({
    name: "",
    email: "",
    image: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const initialAuthError = searchParams.get("error");
  const [error, setError] = useState(
    initialAuthError
      ? initialAuthError === "access_denied"
        ? "Google sign-up was cancelled."
        : "Google sign-up failed. Please try again."
      : ""
  );

  const passwordChecks = useMemo(() => {
    const value = form.password;
    return {
      length: value.length >= 6,
      upper: /[A-Z]/.test(value),
      lower: /[a-z]/.test(value),
    };
  }, [form.password]);

  function update(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const name = form.name.trim();
    const email = form.email.trim();
    if (name.length < 2) {
      setError("Name must be at least 2 characters");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }
    if (!passwordChecks.length || !passwordChecks.upper || !passwordChecks.lower) {
      setError(
        "Password must be at least 6 characters and contain at least one uppercase and one lowercase letter"
      );
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (form.image && !/^https?:\/\//i.test(form.image.trim())) {
      setError("Profile photo must be a valid image URL starting with http(s)://");
      return;
    }
    setLoading(true);
    try {
      const result = await authClient.signUp.email({
        name,
        email,
        password: form.password,
        image: form.image.trim() || undefined,
      });
      if (result.error) {
        throw new Error(result.error.message || "Registration failed");
      }
      clearTokenCache();
      let target = redirect || "";
      try {
        const me = await apiFetch<AppUser>("/users/me");
        if (!target) target = dashboardPath(me.data.role);
      } catch {
        if (!target) target = "/dashboard/buyer";
      }
      toast.success("Account created successfully! Welcome to PixelMart.");
      router.replace(target);
      router.refresh();
    } catch (err: any) {
      const message = authErrorMessage(
        err,
        "Unable to register. Please try again."
      );
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    setError("");
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: redirect || "/dashboard",
        errorCallbackURL: "/register?error=google",
      });
      if (result?.error) {
        throw new Error(result.error.message || "Google sign-up is not available right now");
      }
      // If the browser blocks or delays the redirect, let the user try again.
      window.setTimeout(() => setGoogleLoading(false), 12000);
    } catch (err: any) {
      const message = authErrorMessage(
        err,
        "Google sign-up is not available right now"
      );
      setError(message);
      toast.error(message);
      setGoogleLoading(false);
    }
  }

  return (
    <div className="pixel-grid-bg flex min-h-[80vh] items-center justify-center px-4 py-14">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_30px_70px_-40px_rgba(67,56,202,0.6)] md:grid-cols-[1fr_1.1fr]"
      >
        <div className="relative hidden flex-col justify-between bg-primary p-8 text-primary-foreground md:flex">
          <div className="pointer-events-none absolute -right-10 -bottom-16 size-56 rounded-full bg-white/10 blur-2xl" />
          <BrandLogo href="/" />
          <div className="relative">
            <h1 className="text-3xl font-black leading-tight">
              Start discovering and selling digital products.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-primary-foreground/80">
              Create your free Buyer account to purchase, review and download assets.
              Apply to become a Seller whenever you&apos;re ready.
            </p>
            <div className="mt-6 space-y-2 text-sm text-primary-foreground/85">
              <p>✓ Instant access to your purchases</p>
              <p>✓ Secure Stripe checkout</p>
              <p>✓ Seller dashboard with earnings</p>
            </div>
          </div>
          <p className="relative text-xs text-primary-foreground/60">
            New accounts receive the Buyer role by default.
          </p>
        </div>

        <div className="p-7 sm:p-9">
          <div className="md:hidden">
            <BrandLogo href="/" />
          </div>
          <h2 className="mt-4 text-2xl font-black tracking-tight md:mt-0">Create your account</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Join PixelMart as a Buyer — free forever.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-sm text-destructive">
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="mt-6 space-y-4">
            <div>
              <label className="field-label" htmlFor="reg-name">Full Name</label>
              <div className="relative">
                <User className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="reg-name"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Jane Creator"
                  className="field-input pl-10"
                  autoComplete="name"
                />
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="reg-email">Email</label>
              <div className="relative">
                <Mail className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="reg-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="you@example.com"
                  className="field-input pl-10"
                  autoComplete="email"
                />
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="reg-image">
                Profile Photo URL <span className="normal-case opacity-70">(optional)</span>
              </label>
              <div className="relative">
                <ImageIcon className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="reg-image"
                  value={form.image}
                  onChange={(e) => update("image", e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                  className="field-input pl-10"
                />
              </div>
              {form.image && /^https?:\/\//i.test(form.image.trim()) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={form.image}
                  alt="Profile preview"
                  className="mt-2 size-12 rounded-xl border object-cover"
                />
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="reg-password">Password</label>
                <div className="relative">
                  <Lock className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => update("password", e.target.value)}
                    placeholder="Min 6 characters"
                    className="field-input px-10"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="reg-confirm">Confirm Password</label>
                <input
                  id="reg-confirm"
                  type={showPassword ? "text" : "password"}
                  value={form.confirmPassword}
                  onChange={(e) => update("confirmPassword", e.target.value)}
                  placeholder="Repeat password"
                  className="field-input"
                  autoComplete="new-password"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className={`rounded-full px-2.5 py-1 font-medium ${passwordChecks.length ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" : "bg-muted text-muted-foreground"}`}>
                {passwordChecks.length ? "✓" : "•"} 6+ characters
              </span>
              <span className={`rounded-full px-2.5 py-1 font-medium ${passwordChecks.upper ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" : "bg-muted text-muted-foreground"}`}>
                {passwordChecks.upper ? "✓" : "•"} Uppercase letter
              </span>
              <span className={`rounded-full px-2.5 py-1 font-medium ${passwordChecks.lower ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" : "bg-muted text-muted-foreground"}`}>
                {passwordChecks.lower ? "✓" : "•"} Lowercase letter
              </span>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Creating account..." : "Register"} <ArrowRight className="size-4" />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">or continue with</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={googleLoading}
            className="btn-outline w-full"
          >
            <GoogleIcon className="size-4" />
            {googleLoading ? "Redirecting to Google..." : "Sign up with Google"}
          </button>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login"}
              className="font-semibold text-primary hover:underline"
            >
              Login here
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[70vh] items-center justify-center"><PixelLoader label="Loading registration..." /></div>}>
      <RegisterContent />
    </Suspense>
  );
}
