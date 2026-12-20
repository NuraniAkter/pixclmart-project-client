"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BadgeDollarSign,
  Clock,
  FilePlus2,
  Package,
  Percent,
  ShoppingBag,
  Star,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import type { SellerDashboardData } from "@/lib/dashboard-types";
import { PageHeading, StatCard, StatusBadge } from "@/components/dashboard/ui";
import {
  CategoryPieChart,
  RevenueAreaChart,
  SimpleBarChart,
} from "@/components/charts";
import { PageLoader } from "@/components/pixel-loader";

export default function SellerOverviewPage() {
  const [data, setData] = useState<SellerDashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<SellerDashboardData>("/dashboard/seller")
      .then((res) => setData(res.data))
      .catch((err: any) => setError(err.message || "Could not load your dashboard"));
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
        {error}
      </div>
    );
  }

  if (!data) return <PageLoader label="Loading your seller dashboard..." />;

  const { stats, statusDistribution, monthlyStats, bestSellers } = data;
  const pieData = statusDistribution
    .filter((row) => row.count > 0)
    .map((row) => ({ name: row.status, value: row.count }));

  return (
    <div>
      <PageHeading
        title="Seller Overview"
        subtitle="Your storefront performance, sales and earnings at a glance."
        action={
          <>
            <Link href="/dashboard/seller/products" className="btn-outline h-10">
              My Products
            </Link>
            <Link href="/dashboard/seller/products/add" className="btn-primary h-10">
              <FilePlus2 className="size-4" /> Add Product
            </Link>
          </>
        }
      />

      {stats.pendingProducts > 0 && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
          <span className="flex items-center gap-2">
            <Clock className="size-4" />
            You have <span className="font-bold">{stats.pendingProducts}</span> product
            {stats.pendingProducts === 1 ? "" : "s"} awaiting admin approval.
          </span>
          <Link
            href="/dashboard/seller/products?status=Pending"
            className="font-semibold underline"
          >
            View pending
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Gross Sales"
          value={formatCurrency(stats.grossSales)}
          hint={`${stats.totalSales} unit${stats.totalSales === 1 ? "" : "s"} sold`}
          icon={TrendingUp}
          tone="primary"
        />
        <StatCard
          label="Net Earnings (90%)"
          value={formatCurrency(stats.estimatedEarnings)}
          hint="Your share after 10% commission"
          icon={Wallet}
          tone="emerald"
        />
        <StatCard
          label="Platform Commission"
          value={formatCurrency(stats.platformCommission)}
          hint="10% of gross sales"
          icon={Percent}
          tone="amber"
        />
        <StatCard
          label="Average Rating"
          value={stats.totalReviews > 0 ? `${stats.averageRating.toFixed(1)} / 5` : "New"}
          hint={`${stats.totalReviews} buyer review${stats.totalReviews === 1 ? "" : "s"}`}
          icon={Star}
          tone="violet"
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Products"
          value={stats.totalProducts}
          hint={`${stats.approvedProducts} approved · ${stats.pendingProducts} pending`}
          icon={Package}
          tone="sky"
        />
        <StatCard
          label="Approved & Live"
          value={stats.approvedProducts}
          hint="Visible in the marketplace"
          icon={BadgeDollarSign}
          tone="emerald"
        />
        <StatCard
          label="Pending Review"
          value={stats.pendingProducts}
          hint="Awaiting admin approval"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Rejected"
          value={stats.rejectedProducts}
          hint={`${stats.archivedProducts} archived`}
          icon={ShoppingBag}
          tone="rose"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="pixel-card p-5 sm:p-6">
          <div className="mb-2">
            <h2 className="text-base font-bold">Earnings Trend</h2>
            <p className="text-xs text-muted-foreground">
              Gross sales vs net earnings over the last 6 months (USD)
            </p>
          </div>
          <RevenueAreaChart
            data={monthlyStats}
            xKey="month"
            areas={[
              { key: "gross", label: "Gross Sales", color: "var(--chart-1)" },
              { key: "netEarnings", label: "Net Earnings", color: "var(--chart-5)" },
            ]}
          />
        </div>
        <div className="pixel-card p-5 sm:p-6">
          <div className="mb-2">
            <h2 className="text-base font-bold">Product Status</h2>
            <p className="text-xs text-muted-foreground">Distribution of your listings</p>
          </div>
          {pieData.length ? (
            <CategoryPieChart data={pieData} />
          ) : (
            <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
              Add your first product to see stats.
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="pixel-card p-5 sm:p-6">
          <div className="mb-2">
            <h2 className="text-base font-bold">Units Sold</h2>
            <p className="text-xs text-muted-foreground">Last 6 months</p>
          </div>
          <SimpleBarChart
            data={monthlyStats}
            xKey="month"
            bars={[{ key: "sales", label: "Units Sold", color: "var(--chart-3)" }]}
          />
        </div>
        <div className="pixel-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-base font-bold">Top Products</h2>
            <Link
              href="/dashboard/seller/products"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Manage products
            </Link>
          </div>
          {bestSellers.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-4 py-10 text-center">
              <p className="text-sm font-semibold">No products yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Publish your first digital product to start earning.
              </p>
              <Link href="/dashboard/seller/products/add" className="btn-primary mt-4 h-10">
                <FilePlus2 className="size-4" /> Add Product
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {bestSellers.map((product, index) => (
                <Link
                  key={product.id}
                  href={`/dashboard/seller/products/${product.id}/edit`}
                  className="group flex items-center gap-3 rounded-2xl border border-border/70 p-2.5 transition hover:border-primary/40 hover:bg-primary/[0.03]"
                >
                  <span className="w-4 text-center text-xs font-black text-primary/60">
                    {index + 1}
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.thumbnail || "https://placehold.co/96x72?text=Product"}
                    alt={product.name}
                    className="size-12 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold group-hover:text-primary">
                      {product.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {product.totalSales} sold · {formatCurrency(product.effectivePrice)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-primary">
                      {formatCurrency(product.revenue)}
                    </p>
                    <StatusBadge status={product.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
          <Link
            href="/dashboard/seller/earnings"
            className="btn-outline mt-5 h-10 w-full text-sm"
          >
            View Earnings Breakdown <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
