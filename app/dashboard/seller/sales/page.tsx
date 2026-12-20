"use client";

import { useEffect, useMemo, useState } from "react";
import { Percent, Receipt, Search, ShoppingBag, TrendingUp, Wallet } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { SellerSaleRow } from "@/lib/dashboard-types";
import {
  EmptyState,
  PageHeading,
  StatCard,
  StatusBadge,
  TableSkeleton,
} from "@/components/dashboard/ui";

export default function SellerSalesPage() {
  const [rows, setRows] = useState<SellerSaleRow[] | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    apiFetch<SellerSaleRow[]>("/seller/sales")
      .then((res) => setRows(res.data))
      .catch((err: any) => setError(err.message || "Could not load sales"));
  }, []);

  const filtered = useMemo(() => {
    if (!rows) return [];
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      [row.orderNumber, row.productName, row.buyerName, row.buyerEmail]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [rows, search]);

  const totals = useMemo(() => {
    const list = rows || [];
    return list.reduce(
      (acc, row) => ({
        units: acc.units + Number(row.quantity || 1),
        gross: acc.gross + Number(row.grossSale || 0),
        commission: acc.commission + Number(row.commission || 0),
        net: acc.net + Number(row.netEarnings || 0),
      }),
      { units: 0, gross: 0, commission: 0, net: 0 }
    );
  }, [rows]);

  return (
    <div>
      <PageHeading
        title="Sales"
        subtitle="Every completed sale of your products, including the 10% platform commission and your 90% net earnings."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Units Sold"
          value={totals.units}
          hint={`${(rows || []).length} sale record${(rows || []).length === 1 ? "" : "s"}`}
          icon={ShoppingBag}
          tone="primary"
        />
        <StatCard
          label="Gross Sales"
          value={formatCurrency(totals.gross)}
          hint="Total paid by buyers"
          icon={TrendingUp}
          tone="sky"
        />
        <StatCard
          label="Platform Commission"
          value={formatCurrency(totals.commission)}
          hint="10% of gross sales"
          icon={Percent}
          tone="amber"
        />
        <StatCard
          label="Net Earnings"
          value={formatCurrency(totals.net)}
          hint="90% paid to you"
          icon={Wallet}
          tone="emerald"
        />
      </div>

      <div className="mt-6 mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h2 className="text-lg font-bold">Sales History</h2>
        <div className="relative sm:w-72">
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order, buyer or product..."
            className="field-input h-10 pl-10"
          />
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {!rows && !error ? (
        <TableSkeleton rows={5} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title={rows && rows.length > 0 ? "No sales match your search" : "No sales yet"}
          text={
            rows && rows.length > 0
              ? "Try a different buyer name, order number or product keyword."
              : "Once a buyer purchases one of your approved products, the sale will appear here instantly."
          }
        />
      ) : (
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Product</th>
                <th>Buyer</th>
                <th>Date</th>
                <th>Qty</th>
                <th>Gross</th>
                <th>Commission (10%)</th>
                <th>Net Earnings</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={`${row.orderId}-${row.productId}`}>
                  <td className="font-mono text-xs font-semibold">{row.orderNumber}</td>
                  <td>
                    <div className="flex items-center gap-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={row.productThumbnail || "https://placehold.co/64x48?text=PM"}
                        alt={row.productName}
                        className="h-10 w-14 rounded-lg object-cover"
                      />
                      <span className="line-clamp-2 max-w-48 text-sm font-medium">
                        {row.productName}
                      </span>
                    </div>
                  </td>
                  <td>
                    <p className="text-sm font-medium">{row.buyerName}</p>
                    <p className="text-[11px] text-muted-foreground">{row.buyerEmail}</p>
                  </td>
                  <td className="whitespace-nowrap text-xs text-muted-foreground">
                    {formatDateTime(row.purchaseDate)}
                  </td>
                  <td className="font-semibold">{row.quantity}</td>
                  <td className="whitespace-nowrap font-semibold">
                    {formatCurrency(row.grossSale)}
                  </td>
                  <td className="whitespace-nowrap text-xs text-rose-600">
                    -{formatCurrency(row.commission)}
                  </td>
                  <td className="whitespace-nowrap font-bold text-emerald-600">
                    {formatCurrency(row.netEarnings)}
                  </td>
                  <td>
                    <StatusBadge status={row.paymentStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
