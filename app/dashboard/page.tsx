"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LogOut, ShieldAlert } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { PageLoader } from "@/components/pixel-loader";
import { dashboardPath } from "@/lib/format";

export default function DashboardIndexPage() {
  const { user, loading, blocked, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?redirect=%2Fdashboard");
      return;
    }
    if (blocked || user.status === "blocked") return;
    router.replace(dashboardPath(user.role));
  }, [loading, user, blocked, router]);

  if (loading) return <PageLoader label="Loading your dashboard..." />;

  if (blocked || user?.status === "blocked") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldAlert className="size-8" />
        </div>
        <h1 className="mt-4 text-2xl font-bold">Account Blocked</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Your account has been blocked by an administrator. Please contact PixelMart support
          if you believe this is a mistake.
        </p>
        <button onClick={logout} className="btn-primary mt-6">
          <LogOut className="size-4" /> Logout
        </button>
      </div>
    );
  }

  return <PageLoader label="Redirecting to your dashboard..." />;
}
