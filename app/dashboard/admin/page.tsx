"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Boxes,
  Clock,
  CreditCard,
  DollarSign,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import type { AdminDashboardData } from "@/lib/dashboard-types";
import { PageHeading, StatCard } from "@/components/dashboard/ui";
import {
  CategoryPieChart,
  RevenueAreaChart,
  SimpleBarChart,
} from "@/components/charts";
import { PageLoader } from "@/components/pixel-loader";

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<AdminDashboardData>("/dashboard/admin")
      .then((res) => setData(res.data))
      .catch((err: any) => setError(err.message || "Could not load admin dashboard"));
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
        {error}
      </div>
    );
  }

  if (!data) return <PageLoader label="Loading admin dashboard..." />;

  const { stats, roleDistribution, monthlyStats, registrations, categoryDistribution } = data;
  const rolePie = roleDistribution
    .filter((row) => row.count > 0)
    .map((row) => ({ name: row.role, value: row.count }));

  return (
    <div>
      <PageHeading
        title="Admin Overview"
        subtitle="Marketplace health, revenue, users, product approvals and payments — all in real time."
        action={
          <>
            <Link href="/dashboard/admin/products" className="btn-outline h-10">
              Review Products
            </Link>
            <Link href="/dashboard/admin/orders" className="btn-primary h-10">
              View Orders <ArrowRight className="size-4" />
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Verified Gross Revenue"
          value={formatCurrency(stats.verifiedGrossRevenue)}
          hint={`${stats.paidOrders} paid order${stats.paidOrders === 1 ? "" : "s"}`}
          icon={DollarSign}
          tone="emerald"
        />
        <StatCard
          label="Total Users"
          value={stats.totalUsers}
          hint={`${stats.totalBuyers} buyers · ${stats.totalSellers} sellers · ${stats.totalAdmins} admins`}
          icon={Users}
          tone="primary"
        />
        <StatCard
          label="Products"
          value={stats.totalProducts}
          hint={`${stats.pendingApprovals} awaiting approval`}
          icon={Boxes}
          tone="sky"
        />
        <StatCard
          label="Orders"
          value={stats.totalOrders}
          hint={`${stats.paidOrders} paid · ${stats.totalOrders - stats.paidOrders} not paid`}
          icon={ShoppingBag}
          tone="amber"
        />
      </div>

      {stats.pendingApprovals > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
          <span className="flex items-center gap-2">
            <Clock className="size-4" />
            <span>
              <span className="font-bold">{stats.pendingApprovals}</span> product
              {stats.pendingApprovals === 1 ? " is" : "s are"} waiting for admin review.
            </span>
          </span>
          <Link
            href="/dashboard/admin/products?status=Pending"
            className="font-semibold underline"
          >
            Review now
          </Link>
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">
        <div className="pixel-card p-5 sm:p-6">
          <div className="mb-2">
            <h2 className="text-base font-bold">Revenue &amp; Orders</h2>
            <p className="text-xs text-muted-foreground">
              Verified paid revenue over the last 6 months (USD)
            </p>
          </div>
          <RevenueAreaChart
            data={monthlyStats}
            xKey="month"
            areas={[
              { key: "revenue", label: "Revenue", color: "var(--chart-1)" },
              { key: "orders", label: "Orders", color: "var(--chart-2)" },
            ]}
          />
        </div>
        <div className="pixel-card p-5 sm:p-6">
          <div className="mb-2">
            <h2 className="text-base font-bold">User Roles</h2>
            <p className="text-xs text-muted-foreground">Accounts by role</p>
          </div>
          {rolePie.length ? (
            <CategoryPieChart data={rolePie} />
          ) : (
            <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
              No users yet.
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="pixel-card p-5 sm:p-6">
          <div className="mb-2">
            <h2 className="text-base font-bold">Monthly Orders</h2>
            <p className="text-xs text-muted-foreground">Paid orders per month</p>
          </div>
          <SimpleBarChart
            data={monthlyStats}
            xKey="month"
            bars={[{ key: "orders", label: "Orders", color: "var(--chart-3)" }]}
          />
        </div>
        <div className="pixel-card p-5 sm:p-6">
          <div className="mb-2">
            <h2 className="text-base font-bold">New Registrations</h2>
            <p className="text-xs text-muted-foreground">Users who joined each month</p>
          </div>
          <SimpleBarChart
            data={registrations}
            xKey="month"
            bars={[{ key: "users", label: "New Users", color: "var(--chart-4)" }]}
          />
        </div>
        <div className="pixel-card p-5 sm:p-6">
          <div className="mb-2">
            <h2 className="text-base font-bold">Products by Category</h2>
            <p className="text-xs text-muted-foreground">Catalog composition</p>
          </div>
          {categoryDistribution.length ? (
            <SimpleBarChart
              data={categoryDistribution.slice(0, 7)}
              xKey="category"
              bars={[{ key: "count", label: "Products", color: "var(--chart-5)" }]}
            />
          ) : (
            <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
              No products yet.
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            href: "/dashboard/admin/users",
            icon: Users,
            title: "User Management",
            text: "Change roles, block or unblock accounts.",
          },
          {
            href: "/dashboard/admin/sellers",
            icon: Store,
            title: "Seller Applications",
            text: "Approve or reject seller applications.",
          },
          {
            href: "/dashboard/admin/payments",
            icon: CreditCard,
            title: "Payments",
            text: "Inspect verified Stripe transactions.",
          },
          {
            href: "/dashboard/admin/reviews",
            icon: ShieldCheck,
            title: "Review Moderation",
            text: "Remove policy-violating reviews with a reason.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-2xl border border-border/70 bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_18px_40px_-26px_rgba(67,56,202,0.6)]"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-3 font-bold group-hover:text-primary">{item.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{item.text}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
