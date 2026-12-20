"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Archive,
  Boxes,
  CheckCircle2,
  Eye,
  RefreshCw,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Meta, Product } from "@/lib/types";
import {
  EmptyState,
  Modal,
  PageHeading,
  StatusBadge,
  TableSkeleton,
} from "@/components/dashboard/ui";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { PixelLoader } from "@/components/pixel-loader";

const STATUS_TABS = ["all", "Pending", "Approved", "Rejected", "Archived"];

const CATEGORIES = [
  "Website Templates",
  "UI Kits",
  "Source Code",
  "Graphics & Illustrations",
  "E-books",
  "Presentation Templates",
  "Icons & Fonts",
  "3D Assets",
  "Audio & Music",
  "Marketing Tools",
];

type AdminProduct = Product & {
  sellerName?: string;
  originalFileName?: string;
  fileKey?: string;
  reviewedBy?: string;
};

function AdminProductsContent() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState(searchParams.get("status") || "all");
  const [category, setCategory] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState<AdminProduct[] | null>(null);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<{
    product: AdminProduct;
    status: "Approved" | "Rejected" | "Archived";
  } | null>(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<AdminProduct | null>(null);

  useEffect(() => {
    const queryStatus = searchParams.get("status");
    if (queryStatus && queryStatus !== status) {
      setStatus(queryStatus);
      setPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "10");
    if (status !== "all") params.set("status", status);
    if (category !== "all") params.set("category", category);
    if (search) params.set("search", search);
    try {
      const res = await apiFetch<AdminProduct[]>(`/admin/products?${params.toString()}`);
      setProducts(res.data);
      const m = res.meta as unknown as Meta | undefined;
      setMeta(m || { total: res.data.length, page, limit: 10, totalPages: 1 });
    } catch (err: any) {
      setError(err.message || "Could not load products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [page, status, category, search]);

  useEffect(() => {
    load();
  }, [load]);

  function openModal(product: AdminProduct, nextStatus: "Approved" | "Rejected" | "Archived") {
    setModal({ product, status: nextStatus });
    setReason("");
  }

  async function submitStatus(e: React.FormEvent) {
    e.preventDefault();
    if (!modal) return;
    if (modal.status === "Rejected" && reason.trim().length < 3) {
      toast.error("A rejection reason is required (min 3 characters)");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<AdminProduct>(
        `/admin/products/${modal.product.id}/status`,
        {
          method: "PATCH",
          body: { status: modal.status, rejectionReason: reason.trim() },
        }
      );
      toast.success(res.message || `Product ${modal.status.toLowerCase()}`);
      setModal(null);
      await load();
    } catch (err: any) {
      toast.error(err.message || "Could not update product status");
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    const product = pendingDelete;
    setDeletingId(product.id);
    try {
      const res = await apiFetch<{ id: string }>(`/admin/products/${product.id}`, {
        method: "DELETE",
      });
      toast.success(res.message || "Product deleted");
      setPendingDelete(null);
      await load();
    } catch (err: any) {
      toast.error(err.message || "Could not delete product");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <PageHeading
        title="Product Management"
        subtitle="Approve, reject or archive seller submissions. Rejections require a reason that the seller can see in their dashboard."
        action={
          <button type="button" onClick={() => load()} className="btn-outline h-10">
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />

      <div className="mb-5 flex flex-col gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-border/70 bg-card p-1.5 sm:inline-flex sm:self-start">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setStatus(tab);
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                status === tab
                  ? "bg-primary text-primary-foreground shadow"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {tab === "all" ? "All Products" : tab}
            </button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_220px_auto]">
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
              placeholder="Search by product name or seller..."
              className="field-input h-11 pl-10"
            />
          </form>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="field-input h-11"
            aria-label="Filter by category"
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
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
      </div>

      {error && (
        <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {!products && !error ? (
        <TableSkeleton rows={6} />
      ) : products && products.length === 0 ? (
        <EmptyState
          icon={Boxes}
          title="No products found"
          text="Try another status tab, category or search keyword. New seller submissions appear here as Pending."
        />
      ) : (
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Seller</th>
                <th>Price</th>
                <th>Status</th>
                <th>Sales</th>
                <th>Submitted</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(products || []).map((product) => (
                <tr key={product.id} className="align-top">
                  <td>
                    <div className="flex items-start gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.thumbnail || "https://placehold.co/96x72?text=Product"}
                        alt={product.name}
                        className="h-14 w-20 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <p className="line-clamp-2 max-w-64 font-semibold">{product.name}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {product.category} · {product.fileType?.toUpperCase()}
                        </p>
                        {product.status === "Rejected" && (
                          <p className="mt-1.5 max-w-72 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-700 dark:text-rose-400">
                            <span className="font-bold">Reason: </span>
                            {product.rejectionReason}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="text-sm">{product.sellerName || "Unknown seller"}</td>
                  <td className="whitespace-nowrap">
                    <p className="font-bold text-primary">
                      {formatCurrency(product.effectivePrice ?? product.regularPrice)}
                    </p>
                    {product.discountPrice ? (
                      <p className="text-[11px] text-muted-foreground line-through">
                        {formatCurrency(product.regularPrice)}
                      </p>
                    ) : null}
                  </td>
                  <td>
                    <StatusBadge status={product.status} />
                  </td>
                  <td className="font-semibold">{product.totalSales}</td>
                  <td className="whitespace-nowrap text-xs text-muted-foreground">
                    {formatDate(product.createdAt)}
                  </td>
                  <td>
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      {product.status === "Approved" && (
                        <Link
                          href={`/products/${product.id}`}
                          target="_blank"
                          className="inline-flex size-9 items-center justify-center rounded-lg border border-border/70 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                          title="View public page"
                        >
                          <Eye className="size-4" />
                        </Link>
                      )}
                      {product.status !== "Approved" && (
                        <button
                          type="button"
                          onClick={() => openModal(product, "Approved")}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-500/30 px-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/10 dark:text-emerald-400"
                          title="Approve product"
                        >
                          <CheckCircle2 className="size-3.5" /> Approve
                        </button>
                      )}
                      {product.status !== "Rejected" && product.status !== "Archived" && (
                        <button
                          type="button"
                          onClick={() => openModal(product, "Rejected")}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-500/30 px-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/10"
                          title="Reject product"
                        >
                          <XCircle className="size-3.5" /> Reject
                        </button>
                      )}
                      {product.status === "Approved" && (
                        <button
                          type="button"
                          onClick={() => openModal(product, "Archived")}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border/70 px-2.5 text-xs font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground"
                          title="Archive product"
                        >
                          <Archive className="size-3.5" /> Archive
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setPendingDelete(product)}
                        disabled={deletingId === product.id}
                        className="inline-flex size-9 items-center justify-center rounded-lg border border-border/70 text-muted-foreground transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-600 disabled:opacity-50"
                        title="Delete product permanently"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {products && products.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            Showing {(meta.page - 1) * meta.limit + 1}–
            {Math.min(meta.page * meta.limit, meta.total)} of {meta.total} products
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
        open={Boolean(modal)}
        title={
          modal?.status === "Approved"
            ? "Approve Product"
            : modal?.status === "Rejected"
              ? "Reject Product"
              : "Archive Product"
        }
        onClose={() => setModal(null)}
      >
        {modal && (
          <form onSubmit={submitStatus} className="space-y-4">
            <div className="flex items-center gap-3 rounded-2xl bg-muted/50 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={modal.product.thumbnail || "https://placehold.co/96x72?text=Product"}
                alt={modal.product.name}
                className="h-14 w-20 rounded-xl object-cover"
              />
              <div className="min-w-0">
                <p className="line-clamp-2 text-sm font-bold">{modal.product.name}</p>
                <p className="text-xs text-muted-foreground">
                  by {modal.product.sellerName || "Unknown seller"}
                </p>
              </div>
            </div>

            {modal.status === "Approved" && (
              <p className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-800 dark:text-emerald-300">
                Approving this product makes it publicly visible in the marketplace and
                available for purchase immediately.
              </p>
            )}
            {modal.status === "Archived" && (
              <p className="rounded-2xl border border-border/70 bg-muted/50 p-4 text-sm text-muted-foreground">
                Archiving hides this product from the marketplace. Existing buyers keep access
                to their purchases and reviews remain intact.
              </p>
            )}
            {modal.status === "Rejected" && (
              <div>
                <label className="field-label" htmlFor="rejection-reason">
                  Rejection Reason (required)
                </label>
                <textarea
                  id="rejection-reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain what the seller needs to fix before resubmitting (min 3 characters)..."
                  className="field-textarea"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  This reason is shown to the seller in their My Products dashboard.
                </p>
              </div>
            )}

            <div className="flex gap-2">
              <button type="button" onClick={() => setModal(null)} className="btn-outline flex-1">
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`inline-flex h-11 flex-1 items-center justify-center rounded-xl px-4 text-sm font-semibold text-white transition disabled:opacity-60 ${
                  modal.status === "Approved"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : modal.status === "Rejected"
                      ? "bg-rose-600 hover:bg-rose-700"
                      : "bg-slate-700 hover:bg-slate-800"
                }`}
              >
                {submitting
                  ? "Updating..."
                  : modal.status === "Approved"
                    ? "Approve Product"
                    : modal.status === "Rejected"
                      ? "Reject Product"
                      : "Archive Product"}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this product permanently?"
        description={
          pendingDelete
            ? `"${pendingDelete.name}" will be removed from the database along with its listing data. This action cannot be undone — archive it instead if buyers should keep access.`
            : ""
        }
        confirmLabel="Delete Permanently"
        loading={Boolean(pendingDelete && deletingId === pendingDelete.id)}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<PixelLoader label="Loading products..." />}>
      <AdminProductsContent />
    </Suspense>
  );
}
