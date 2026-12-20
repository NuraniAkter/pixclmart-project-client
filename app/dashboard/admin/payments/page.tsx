"use client";

import { useCallback, useEffect, useState } from "react";
import { CreditCard, Eye, RefreshCw, Search } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { Meta, Payment } from "@/lib/types";
import {
  EmptyState,
  Modal,
  PageHeading,
  StatCard,
  StatusBadge,
  TableSkeleton,
} from "@/components/dashboard/ui";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detail, setDetail] = useState<Payment | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "10");
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (search) params.set("search", search);
    try {
      const res = await apiFetch<Payment[]>(`/admin/payments?${params.toString()}`);
      setPayments(res.data);
      const m = res.meta as unknown as Meta | undefined;
      setMeta(m || { total: res.data.length, page, limit: 10, totalPages: 1 });
    } catch (err: any) {
      setError(err.message || "Could not load payments");
      setPayments([]);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, search]);

  useEffect(() => {
    load();
  }, [load]);

  const pageTotal = (payments || []).reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  return (
    <div>
      <PageHeading
        title="Payments"
        subtitle="Inspect verified Stripe payments recorded by the backend after successful checkout verification."
        action={
          <button type="button" onClick={() => load()} className="btn-outline h-10">
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Payments (filtered)"
          value={meta.total}
          hint="Matching current filters"
          icon={CreditCard}
          tone="primary"
        />
        <StatCard
          label="Amount on Page"
          value={formatCurrency(pageTotal)}
          hint="Sum of payments shown"
          icon={CreditCard}
          tone="emerald"
        />
        <StatCard
          label="Gateway"
          value="Stripe"
          hint="Verified server-side"
          icon={CreditCard}
          tone="violet"
        />
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_170px_auto]">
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
            placeholder="Search transaction ID, order number or buyer email..."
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
          aria-label="Filter payments by status"
        >
          <option value="all">All statuses</option>
          <option value="paid">Paid</option>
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

      {!payments && !error ? (
        <TableSkeleton rows={6} />
      ) : payments && payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payments found"
          text="Payments appear here automatically after a Buyer completes Stripe checkout and the backend verifies the session."
        />
      ) : (
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Order</th>
                <th>Buyer</th>
                <th>Gateway</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Validated</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(payments || []).map((payment) => (
                <tr key={payment.id}>
                  <td>
                    <p className="max-w-40 truncate font-mono text-xs font-semibold">
                      {payment.transactionId}
                    </p>
                  </td>
                  <td className="font-mono text-xs font-semibold">{payment.orderNumber}</td>
                  <td>
                    <p className="text-sm font-semibold">{payment.buyerName}</p>
                    <p className="text-[11px] text-muted-foreground">{payment.buyerEmail}</p>
                  </td>
                  <td>
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                      {payment.paymentGateway}
                    </span>
                  </td>
                  <td className="font-bold whitespace-nowrap text-primary">
                    {formatCurrency(payment.amount)}
                    <span className="ml-1 text-[10px] font-medium text-muted-foreground uppercase">
                      {payment.currency}
                    </span>
                  </td>
                  <td>
                    <StatusBadge status={payment.status} />
                  </td>
                  <td className="text-xs whitespace-nowrap text-muted-foreground">
                    {formatDateTime(payment.validationDate)}
                  </td>
                  <td>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setDetail(payment)}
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

      {payments && payments.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            Showing {(meta.page - 1) * meta.limit + 1}–
            {Math.min(meta.page * meta.limit, meta.total)} of {meta.total} payments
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

      <Modal
        open={Boolean(detail)}
        title="Payment Details"
        onClose={() => setDetail(null)}
      >
        {detail && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-primary p-5 text-primary-foreground">
              <p className="text-xs font-semibold uppercase tracking-wider opacity-80">
                Verified Amount
              </p>
              <p className="mt-1 text-3xl font-black">{formatCurrency(detail.amount)}</p>
              <p className="mt-1 font-mono text-xs opacity-80">
                {detail.currency.toUpperCase()} · {detail.paymentGateway}
              </p>
            </div>
            <dl className="space-y-2.5 rounded-2xl border border-border/70 p-4 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <StatusBadge status={detail.status} />
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Transaction ID</dt>
                <dd className="max-w-56 truncate font-mono text-xs font-semibold">
                  {detail.transactionId}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Order Number</dt>
                <dd className="font-mono text-xs font-semibold">{detail.orderNumber}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Buyer</dt>
                <dd className="text-right">
                  <span className="block font-semibold">{detail.buyerName}</span>
                  <span className="block text-xs text-muted-foreground">
                    {detail.buyerEmail}
                  </span>
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Validation Date</dt>
                <dd className="text-xs font-semibold">
                  {formatDateTime(detail.validationDate)}
                </dd>
              </div>
            </dl>
            {detail.gatewayDetails && (
              <div>
                <p className="field-label">Gateway Response Details</p>
                <pre className="max-h-56 overflow-auto rounded-xl bg-slate-950 p-4 text-[11px] leading-relaxed text-emerald-300">
                  {JSON.stringify(detail.gatewayDetails, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
