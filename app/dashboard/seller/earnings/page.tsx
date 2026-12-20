"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BadgePercent, Banknote, Info, TrendingUp, Wallet } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { SellerEarningsData } from "@/lib/dashboard-types";
import {
  EmptyState,
  PageHeading,
  StatCard,
  TableSkeleton,
} from "@/components/dashboard/ui";

export default function SellerEarningsPage() {
  const [data, setData] = useState<SellerEarningsData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<SellerEarningsData>("/seller/earnings")
      .then((res) => setData(res.data))
      .catch((err: any) => setError(err.message || "Could not load earnings"));
  }, []);

  return (
    <div>
      <PageHeading
        title="Earnings"
        subtitle="Transparent breakdown of your revenue. PixelMart keeps a flat 10% platform commission and you earn 90% of every completed sale."
        action={
          <Link href="/dashboard/seller/sales" className="btn-outline h-10">
            View Sales
          </Link>
        }
      />

      <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-primary/20 bg-primary/[0.05] px-4 py-3.5 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" />
        <p>
          Earnings are calculated only from <span className="font-semibold text-foreground">paid</span>{" "}
          orders verified by our backend. Commission is 10% of gross item sales; net earnings are
          the remaining 90%.
        </p>
      </div>

      {error && (
        <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {!data && !error ? (
        <TableSkeleton rows={5} />
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Gross Sales"
              value={formatCurrency(data.totals.grossSales)}
              hint="Total sales before commission"
              icon={TrendingUp}
              tone="primary"
            />
            <StatCard
              label="Platform Commission (10%)"
              value={formatCurrency(data.totals.platformCommission)}
              hint="Retained by PixelMart"
              icon={BadgePercent}
              tone="amber"
            />
            <StatCard
              label="Net Earnings (90%)"
              value={formatCurrency(data.totals.netEarnings)}
              hint="Your payable earnings"
              icon={Wallet}
              tone="emerald"
            />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_320px]">
            <div>
              <h2 className="mb-4 text-lg font-bold">Earnings History</h2>
              {data.history.length === 0 ? (
                <EmptyState
                  icon={Banknote}
                  title="No earnings yet"
                  text="When buyers purchase your approved products, each sale and its commission breakdown will appear here."
                  action={
                    <Link href="/dashboard/seller/products/add" className="btn-primary">
                      Add a Product
                    </Link>
                  }
                />
              ) : (
                <div className="table-shell">
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Order</th>
                        <th>Product</th>
                        <th>Qty</th>
                        <th>Gross</th>
                        <th>Commission</th>
                        <th>Net Earnings</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.history.map((row) => (
                        <tr key={row.id}>
                          <td className="whitespace-nowrap text-xs text-muted-foreground">
                            {formatDateTime(row.date)}
                          </td>
                          <td className="font-mono text-xs font-semibold">
                            {row.orderNumber}
                          </td>
                          <td>
                            <p className="line-clamp-2 max-w-56 text-sm font-medium">
                              {row.productName}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              Buyer: {row.buyerName}
                            </p>
                          </td>
                          <td className="font-semibold">{row.quantity}</td>
                          <td className="whitespace-nowrap font-semibold">
                            {formatCurrency(row.gross)}
                          </td>
                          <td className="whitespace-nowrap text-xs text-rose-600">
                            -{formatCurrency(row.commission)}
                          </td>
                          <td className="whitespace-nowrap font-bold text-emerald-600">
                            {formatCurrency(row.netEarnings)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <aside className="space-y-4">
              <div className="pixel-card p-6">
                <h3 className="text-base font-bold">Example Payout</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  For a $100 digital product sale
                </p>
                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Buyer pays</span>
                    <span className="font-bold">$100.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Platform fee (10%)</span>
                    <span className="font-semibold text-rose-600">-$10.00</span>
                  </div>
                  <div className="h-px bg-border" />
                  <div className="flex justify-between text-base">
                    <span className="font-bold">You earn</span>
                    <span className="font-black text-emerald-600">$90.00</span>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl bg-primary p-6 text-primary-foreground">
                <p className="text-xs font-semibold uppercase tracking-wider opacity-80">
                  Total Net Earnings
                </p>
                <p className="mt-1 text-3xl font-black">
                  {formatCurrency(data.totals.netEarnings)}
                </p>
                <p className="mt-2 text-xs text-primary-foreground/80">
                  From {data.history.length} completed sale
                  {data.history.length === 1 ? "" : "s"}.
                </p>
              </div>
            </aside>
          </div>
        </>
      ) : null}
    </div>
  );
}
