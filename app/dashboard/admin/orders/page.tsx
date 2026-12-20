"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, Info, Receipt, RefreshCw, Search, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { Meta, Order } from "@/lib/types";
import {
  EmptyState,
  Modal,
  PageHeading,
  StatCard,
  StatusBadge,
  TableSkeleton,
} from "@/components/dashboard/ui";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detail, setDetail] = useState<Order | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "10");
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (search) params.set("search", search);
    try {
      const res = await apiFetch<Order[]>(`/admin/orders?${params.toString()}`);
      setOrders(res.data);
      const m = res.meta as unknown as Meta | undefined;
      setMeta(m || { total: res.data.length, page, limit: 10, totalPages: 1 });
    } catch (err: any) {
      setError(err.message || "Could not load orders");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, search]);

  useEffect(() => {
    load();
  }, [load]);

  async function openDetail(id: string) {
    setDetailLoading(true);
    try {
      const res = await apiFetch<Order>(`/admin/orders/${id}`);
      setDetail(res.data);
    } catch (err: any) {
      toast.error(err.message || "Could not load order details");
    } finally {
      setDetailLoading(false);
    }
  }

  const pagePaidTotal = (orders || [])
    .filter((order) => order.paymentStatus === "paid")
    .reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);

  return (
    <div>
      <PageHeading
        title="Orders"
        subtitle="Monitor all marketplace orders. Payment status is controlled only by verified Stripe payments — there is no manual mark-as-paid."
        action={
          <button type="button" onClick={() => load()} className="btn-outline h-10">
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Orders (filtered)"
          value={meta.total}
          hint="Matching current filters"
          icon={ShoppingBag}
          tone="primary"
        />
        <StatCard
          label="Paid Orders on Page"
          value={(orders || []).filter((o) => o.paymentStatus === "paid").length}
          hint="Verified by backend"
          icon={Receipt}
          tone="emerald"
        />
        <StatCard
          label="Paid Revenue on Page"
          value={formatCurrency(pagePaidTotal)}
          hint="Sum of paid orders shown"
          icon={Info}
          tone="amber"
        />
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_180px_auto]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(searchInput.trim());
            setPage(1);
          }}
          className="relative"
        >
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by order number, buyer name or email..."
            className="field-input h-11 pl-10"
          />
        </form>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="field-input h-11"
          aria-label="Filter orders by payment status"
        >
          <option value="all">All statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
        <button
          type="button"
          onClick={() => {
            setSearch(searchInput.trim());
            setPage(1);
            load();
          }}
          className="btn-primary h-11"
        >
          Apply Filters
        </button>
      </div>

      {error && (
        <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {!orders && !error ? (
        <TableSkeleton rows={6} />
      ) : orders && orders.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No orders found"
          text="Try a different status filter or search keyword. New orders appear here as soon as a buyer starts checkout."
        />
      ) : (
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Buyer</th>
                <th>Items</th>
                <th>Subtotal</th>
                <th>Discount</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Placed</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(orders || []).map((order) => (
                <tr key={order.id}>
                  <td>
                    <p className="font-mono text-xs font-bold">{order.orderNumber}</p>
                    {order.transactionId && (
                      <p className="mt-0.5 max-w-32 truncate font-mono text-[10px] text-muted-foreground">
                        {order.transactionId}
                      </p>
                    )}
                  </td>
                  <td>
                    <p className="text-sm font-semibold">{order.buyerName}</p>
                    <p className="text-[11px] text-muted-foreground">{order.buyerEmail}</p>
                  </td>
                  <td>
                    <p className="text-sm font-semibold">{order.items.length} item{order.items.length === 1 ? "" : "s"}</p>
                    <p className="line-clamp-1 max-w-44 text-[11px] text-muted-foreground">
                      {order.items.map((item) => item.name).join(", ")}
                    </p>
                  </td>
                  <td className="whitespace-nowrap text-sm">{formatCurrency(order.subtotal)}</td>
                  <td className="whitespace-nowrap text-sm text-emerald-600">
                    -{formatCurrency(order.discount)}
                  </td>
                  <td className="whitespace-nowrap font-bold text-primary">
                    {formatCurrency(order.totalAmount)}
                  </td>
                  <td>
                    <StatusBadge status={order.paymentStatus} />
                  </td>
                  <td className="whitespace-nowrap text-xs text-muted-foreground">
                    {formatDateTime(order.createdAt)}
                  </td>
                  <td>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => openDetail(order.id)}
                        disabled={detailLoading}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border/70 px-2.5 text-xs font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                      >
                        <Eye className="size-3.5" /> Details
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {orders && orders.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            Showing {(meta.page - 1) * meta.limit + 1}–
            {Math.min(meta.page * meta.limit, meta.total)} of {meta.total} orders
          </p>
          {meta.totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={meta.page <= 1 || loading}
                className="btn-outline h-9 px-3 text-xs disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs font-semibold">
                Page {meta.page} of {meta.totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                disabled={meta.page >= meta.totalPages || loading}
                className="btn-outline h-9 px-3 text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      <Modal open={Boolean(detail)} title="Order Details" onClose={() => setDetail(null)}>
        {detail && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-sm font-bold">{detail.orderNumber}</p>
                <p className="text-xs text-muted-foreground">
                  Placed {formatDateTime(detail.createdAt)}
                </p>
              </div>
              <div className="flex gap-2">
                <StatusBadge status={detail.paymentStatus} />
                <StatusBadge status={detail.orderStatus} />
              </div>
            </div>

            <div className="grid gap-2 rounded-2xl bg-muted/50 p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Buyer</p>
                <p className="font-semibold">{detail.buyerName}</p>
                <p className="text-xs text-muted-foreground">{detail.buyerEmail}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  Transaction
                </p>
                <p className="truncate font-mono text-xs font-semibold">
                  {detail.transactionId || "Not yet paid"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {detail.paidAt ? `Paid ${formatDateTime(detail.paidAt)}` : "Awaiting payment"}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {detail.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center gap-3 rounded-xl border border-border/70 p-2.5"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.thumbnail || "https://placehold.co/80x60?text=PM"}
                    alt={item.name}
                    className="h-12 w-16 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-semibold">{item.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      by {item.sellerName} · Qty {item.quantity}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-bold">{formatCurrency(item.price * item.quantity)}</p>
                    <p className="text-[10px] text-muted-foreground">
                      Net to seller {formatCurrency(item.netEarning)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <dl className="space-y-2 rounded-2xl border border-border/70 p-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd>{formatCurrency(detail.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Discount</dt>
                <dd className="text-emerald-600">-{formatCurrency(detail.discount)}</dd>
              </div>
              <div className="flex justify-between border-t border-border/70 pt-2 text-base font-black">
                <dt>Total</dt>
                <dd className="text-primary">{formatCurrency(detail.totalAmount)}</dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>
    </div>
  );
}
