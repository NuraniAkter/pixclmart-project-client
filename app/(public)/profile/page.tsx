"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { PageLoader } from "@/components/pixel-loader";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { dashboardPath } from "@/lib/format";

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, blocked } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?redirect=%2Fprofile");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <PageLoader label="Loading your profile..." />
      </div>
    );
  }

  if (blocked || user.status === "blocked") {
    return (
      <div className="pixel-container flex min-h-[55vh] flex-col items-center justify-center text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldAlert className="size-8" />
        </div>
        <h1 className="mt-4 text-2xl font-bold">Account Blocked</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Your account is currently blocked. Please contact support for assistance.
        </p>
        <Link href="/contact" className="btn-primary mt-5">
          Contact Support
        </Link>
      </div>
    );
  }

  return (
    <div className="pixel-container py-12 sm:py-16">
      <Link
        href={dashboardPath(user.role)}
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" /> Back to Dashboard
      </Link>
      <div className="mt-5 mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Account</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">My Profile</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          View and update your PixelMart profile. Your role, email and account status are
          read-only and managed securely by the platform.
        </p>
      </div>
      <ProfileForm />
    </div>
  );
}
