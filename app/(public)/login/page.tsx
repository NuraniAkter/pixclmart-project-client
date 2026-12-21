"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/app/lib/auth-client";
import { apiFetch, clearTokenCache } from "@/lib/api";
import { authErrorMessage } from "@/lib/auth-error";
import { BrandLogo } from "@/components/brand-logo";
import { GoogleIcon } from "@/components/google-icon";
import { PixelLoader } from "@/components/pixel-loader";
import { dashboardPath } from "@/lib/format";
import type { AppUser } from "@/lib/types";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const initialAuthError = searchParams.get("error");
  const [error, setError] = useState(
    initialAuthError
      ? initialAuthError === "access_denied"
        ? "Google login was cancelled."
        : "Google login failed. Please try again."
      : ""
  );

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Email and password are required");
      toast.error("Email and password are required");
      return;
    }
    setLoading(true);
    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      });
      if (result.error) {
        throw new Error(result.error.message || "Invalid email or password");
      }
      clearTokenCache();
      let target = redirect || "";
      try {
        const me = await apiFetch<AppUser>("/users/me");
        if (me.data.status === "blocked") {
          await authClient.signOut();
          clearTokenCache();
          throw new Error("Your account has been blocked. Please contact support.");
        }
        if (!target) target = dashboardPath(me.data.role);
      } catch (err: any) {
        if (/blocked/i.test(err.message || "")) throw err;
        if (!target) target = redirect || "/dashboard";
      }
      toast.success("Welcome back to PixelMart!");
      router.replace(target);
      router.refresh();
    } catch (err: any) {
      const message = authErrorMessage(err, "Unable to login. Please try again.");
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
        errorCallbackURL: "/login?error=google",
      });
      if (result?.error) {
        throw new Error(result.error.message || "Google login is not available right now");
      }
      // If the browser blocks or delays the redirect, let the user try again.
      window.setTimeout(() => setGoogleLoading(false), 12000);
    } catch (err: any) {
      const message = authErrorMessage(
        err,
        "Google login is not available right now"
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
        className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_30px_70px_-40px_rgba(67,56,202,0.6)] md:grid-cols-[1fr_1.05fr]"
      >
        <div className="relative hidden flex-col justify-between bg-primary p-8 text-primary-foreground md:flex">
          <div className="pointer-events-none absolute -right-10 -bottom-16 size-56 rounded-full bg-white/10 blur-2xl" />
          <BrandLogo href="/" />
          <div className="relative">
            <h1 className="text-3xl font-black leading-tight">
              Welcome back to your creative marketplace.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-primary-foreground/80">
              Access your purchases, downloads, reviews and seller tools in one
              secure workspace.
            </p>
            <div className="mt-6 space-y-2 text-sm text-primary-foreground/85">
              <p>✓ Instant download access</p>
              <p>✓ Order &amp; payment history</p>
              <p>✓ Role-based dashboards</p>
            </div>
          </div>
          <p className="relative text-xs text-primary-foreground/60">
            Secure authentication powered by Better Auth.
          </p>
        </div>

        <div className="p-7 sm:p-9">
          <div className="md:hidden">
            <BrandLogo href="/" />
          </div>
          <h2 className="mt-4 text-2xl font-black tracking-tight md:mt-0">Login to PixelMart</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Sign in with your email or Google account.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-sm text-destructive">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="field-label" htmlFor="login-email">Email</label>
              <div className="relative">
                <Mail className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="field-input pl-10"
                  autoComplete="email"
                />
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="login-password">Password</label>
              <div className="relative">
                <Lock className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="field-input px-10"
                  autoComplete="current-password"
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
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Signing in..." : "Login"} <ArrowRight className="size-4" />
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
            {googleLoading ? "Redirecting to Google..." : "Continue with Google"}
          </button>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            New to PixelMart?{" "}
            <Link
              href={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register"}
              className="font-semibold text-primary hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[70vh] items-center justify-center"><PixelLoader label="Loading login..." /></div>}>
      <LoginContent />
    </Suspense>
  );
}
