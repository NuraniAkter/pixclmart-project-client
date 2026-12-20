"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Download,
  Heart,
  Receipt,
  ShoppingBag,
  Star,
  Wallet,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import type { BuyerDashboardData } from "@/lib/dashboard-types";
import {
  EmptyState,
  PageHeading,
  StatCard,
  StatusBadge,
} from "@/components/dashboard/ui";
import { RevenueAreaChart, SimpleBarChart } from "@/components/charts";
import { PageLoader } from "@/components/pixel-loader";

export default function BuyerOverviewPage() {
  const [data, setData] = useState<BuyerDashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<BuyerDashboardData>("/dashboard/buyer")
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

  if (!data) return <PageLoader label="Loading your buyer dashboard..." />;

  const { stats, recentPurchases, recentDownloads, monthlySpending } = data;

  return (
    <div>
      <PageHeading
        title="Buyer Overview"
        subtitle="Track your orders, spending, downloads and reviews in one place."
        action={
          <>
            <Link href="/products" className="btn-outline h-10">
              Explore Products
            </Link>
            <Link href="/dashboard/buyer/purchases" className="btn-primary h-10">
              My Purchases <ArrowRight className="size-4" />
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Orders"
          value={stats.totalPurchases}
          hint="Paid & verified orders"
          icon={ShoppingBag}
          tone="primary"
        />
        <StatCard
          label="Total Spent"
          value={formatCurrency(stats.totalAmountSpent)}
          hint="Lifetime marketplace spend"
          icon={Wallet}
          tone="emerald"
        />
        <StatCard
          label="Products Owned"
          value={stats.downloadableProducts}
          hint="Available for instant download"
          icon={Download}
          tone="sky"
        />
        <StatCard
          label="Reviews Written"
          value={stats.totalReviews}
          hint="Verified purchase reviews"
          icon={Star}
          tone="amber"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="pixel-card p-5 sm:p-6">
          <div className="mb-2">
            <h2 className="text-base font-bold">Monthly Spending</h2>
            <p className="text-xs text-muted-foreground">Last 6 months (USD)</p>
          </div>
          <RevenueAreaChart
            data={monthlySpending}
            xKey="month"
            areas={[{ key: "spent", label: "Spent", color: "var(--chart-1)" }]}
          />
        </div>
        <div className="pixel-card p-5 sm:p-6">
          <div className="mb-2">
            <h2 className="text-base font-bold">Monthly Orders</h2>
            <p className="text-xs text-muted-foreground">Completed orders per month</p>
          </div>
          <SimpleBarChart
            data={monthlySpending}
            xKey="month"
            bars={[{ key: "orders", label: "Orders", color: "var(--chart-2)" }]}
          />
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="pixel-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-base font-bold">Recent Purchases</h2>
            <Link
              href="/dashboard/buyer/purchases"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          {recentPurchases.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No purchases yet"
              text="When you complete a purchase, your orders will show up here with instant downloads."
              action={
                <Link href="/products" className="btn-primary h-10">
                  Start Exploring
                </Link>
              }
            />
          ) : (
            <div className="table-shell">
              <table>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Items</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPurchases.map((order) => (
                    <tr key={order.id}>
                      <td className="font-mono text-xs font-semibold">{order.orderNumber}</td>
                      <td>
                        <span className="line-clamp-1 max-w-52 text-sm">
                          {order.items.map((item) => item.name).join(", ")}
                        </span>
                      </td>
                      <td className="whitespace-nowrap text-xs text-muted-foreground">
                        {formatDate(order.paidAt || order.createdAt)}
                      </td>
                      <td className="font-bold text-primary">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td>
                        <StatusBadge status={order.paymentStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="pixel-card p-5 sm:p-6">
          <h2 className="mb-4 text-base font-bold">Recent Downloads</h2>
          {recentDownloads.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              Your download activity will appear here.
            </div>
          ) : (
            <div className="space-y-3">
              {recentDownloads.map((item) => (
                <Link
                  key={`${item.orderId}-${item.productId}`}
                  href={`/products/${item.productId}`}
                  className="flex items-center gap-3 rounded-xl border border-border/70 p-2.5 transition hover:border-primary/40 hover:bg-primary/[0.03]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.thumbnail || "https://placehold.co/80x80?text=PM"}
                    alt={item.name}
                    className="size-12 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{item.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {formatDate(item.downloadedAt)} · {item.downloadCount} download
                      {item.downloadCount === 1 ? "" : "s"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
          <Link
            href="/dashboard/buyer/wishlist"
            className="btn-outline mt-5 h-10 w-full text-sm"
          >
            <Heart className="size-4" /> View Wishlist
          </Link>
        </div>
      </div>
    </div>
  );
}
