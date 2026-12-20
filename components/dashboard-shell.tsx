"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  BookOpen,
  Boxes,
  CreditCard,
  FilePlus2,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Settings,
  ShoppingBag,
  Star,
  Store,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { BrandLogo } from "@/components/brand-logo";
import { PageLoader } from "@/components/pixel-loader";
import { dashboardPath, initials } from "@/lib/format";
import type { Role } from "@/lib/types";

const navByRole: Record<
  Role,
  { href: string; label: string; icon: typeof Home }[]
> = {
  Buyer: [
    { href: "/dashboard/buyer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/buyer/purchases", label: "My Purchases", icon: ShoppingBag },
    { href: "/dashboard/buyer/reviews", label: "My Reviews", icon: Star },
    { href: "/dashboard/buyer/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/buyer/profile", label: "Profile", icon: Settings },
  ],
  Seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/seller/products/add", label: "Add Product", icon: FilePlus2 },
    { href: "/dashboard/seller/products", label: "My Products", icon: Package },
    { href: "/dashboard/seller/sales", label: "Sales", icon: ShoppingBag },
    { href: "/dashboard/seller/earnings", label: "Earnings", icon: Wallet },
    { href: "/dashboard/seller/reviews", label: "Reviews", icon: MessageSquare },
    { href: "/dashboard/seller/profile", label: "Profile", icon: Settings },
  ],
  Admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "User Management", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Seller Applications", icon: Store },
    { href: "/dashboard/admin/products", label: "Product Management", icon: Boxes },
    { href: "/dashboard/admin/orders", label: "Orders", icon: ShoppingBag },
    { href: "/dashboard/admin/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: MessageSquare },
  ],
};

export function DashboardShell({
  role,
  children,
}: {
  role: Role;
  children: ReactNode;
}) {
  const { user, loading, blocked, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (blocked) return;
    if (user.role !== role) {
      router.replace("/unauthorized");
    }
  }, [loading, user, blocked, role, pathname, router]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  if (loading) {
    return <PageLoader label="Checking your session..." />;
  }

  if (!user) {
    return <PageLoader label="Redirecting to login..." />;
  }

  if (blocked || user.status === "blocked") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertTriangle className="size-8" />
        </div>
        <h1 className="text-2xl font-bold">Account Blocked</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Your PixelMart account has been blocked by an administrator. You cannot
          access dashboards, purchase products, or perform authenticated actions
          until your account is unblocked.
        </p>
        <button onClick={logout} className="btn-primary mt-6">
          <LogOut className="size-4" /> Logout
        </button>
      </div>
    );
  }

  if (user.role !== role) {
    return <PageLoader label="Redirecting..." />;
  }

  const links = navByRole[role];

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-sidebar-border bg-sidebar transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
            <BrandLogo href="/" />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1.5 hover:bg-sidebar-accent lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="mx-4 mt-5 flex items-center gap-3 rounded-2xl bg-sidebar-accent/70 p-3">
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt={user.name}
                className="size-11 rounded-xl object-cover"
              />
            ) : (
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
                {initials(user.name)}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              <span className="mt-0.5 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary uppercase">
                {user.role}
              </span>
            </div>
          </div>

          <nav className="mt-5 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
            {links.map((link) => {
              const Icon = link.icon;
              const matching = links.filter((item) =>
                item.href === dashboardPath(role)
                  ? pathname === item.href
                  : pathname.startsWith(item.href)
              );
              const activeHref = matching.sort(
                (a, b) => b.href.length - a.href.length
              )[0]?.href;
              const active = link.href === activeHref;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-primary text-primary-foreground shadow-[0_8px_20px_-12px_oklch(0.47_0.23_277/0.9)]"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent"
                  }`}
                >
                  <Icon className="size-4" />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-sidebar-border p-3">
            <Link
              href="/products"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent"
            >
              <BookOpen className="size-4" /> Explore Marketplace
            </Link>
            <button
              type="button"
              onClick={logout}
              className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-500/10"
            >
              <LogOut className="size-4" /> Logout
            </button>
          </div>
        </aside>

        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main */}
        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border/70 bg-background/85 px-4 backdrop-blur-xl sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="flex size-10 items-center justify-center rounded-xl border border-border/70 lg:hidden"
                aria-label="Open sidebar"
              >
                <Menu className="size-5" />
              </button>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {role} Dashboard
                </p>
                <p className="text-sm font-bold">PixelMart Workspace</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="hidden h-10 items-center gap-2 rounded-xl border border-border/70 px-3.5 text-sm font-medium hover:bg-muted sm:flex"
              >
                <Home className="size-4" /> Storefront
              </Link>
              <Link
                href={
                  role === "Buyer"
                    ? "/dashboard/buyer/profile"
                    : role === "Seller"
                      ? "/dashboard/seller/profile"
                      : "/profile"
                }
                className="flex size-10 items-center justify-center overflow-hidden rounded-xl bg-primary/10 text-xs font-bold text-primary"
                title={user.name}
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt={user.name} className="h-full w-full object-cover" />
                ) : (
                  initials(user.name)
                )}
              </Link>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
