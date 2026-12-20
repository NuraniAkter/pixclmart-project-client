"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Archive,
  Eye,
  FilePlus2,
  Package,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Meta, Product } from "@/lib/types";
import {
  EmptyState,
  PageHeading,
  StatusBadge,
  TableSkeleton,
} from "@/components/dashboard/ui";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { PixelLoader } from "@/components/pixel-loader";

const STATUS_TABS = ["all", "Pending", "Approved", "Rejected", "Archived"];

function SellerProductsContent() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status") || "all";
  const [status, setStatus] = useState(initialStatus);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState<Product[] | null>(null);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 8, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);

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
    params.set("limit", "8");
    if (status !== "all") params.set("status", status);
    if (search) params.set("search", search);
    try {
      const res = await apiFetch<Product[]>(`/seller/products?${params.toString()}`);
      setProducts(res.data);
      const m = res.meta as unknown as Meta | undefined;
      setMeta(m || { total: res.data.length, page, limit: 8, totalPages: 1 });
    } catch (err: any) {
      setError(err.message || "Could not load your products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [status, search, page]);

  useEffect(() => {
    load();
  }, [load]);

  function changeStatus(next: string) {
    setStatus(next);
    setPage(1);
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    const product = pendingDelete;
    setBusyId(product.id);
    try {
      const res = await apiFetch<{ archived?: boolean; deleted?: boolean }>(
        `/seller/products/${product.id}`,
        { method: "DELETE" }
      );
      toast.success(res.message || "Product removed");
      setPendingDelete(null);
      await load();
    } catch (err: any) {
      toast.error(err.message || "Could not remove product");
    } finally {
      setBusyId(null);
    }
  }

  const willArchive = Boolean(
    pendingDelete &&
      (pendingDelete.status === "Approved" || pendingDelete.totalSales > 0)
  );

  return (
    <div>
      <PageHeading
        title="My Products"
        subtitle="Manage your listings. New and updated products require admin approval before going live."
        action={
          <>
            <button
              type="button"
              onClick={() => load()}
              className="btn-outline h-10"
              aria-label="Refresh products"
            >
              <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <Link href="/dashboard/seller/products/add" className="btn-primary h-10">
              <FilePlus2 className="size-4" /> Add Product
            </Link>
          </>
        }
      />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-border/70 bg-card p-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => changeStatus(tab)}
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
        <form onSubmit={submitSearch} className="flex gap-2">
          <div className="relative flex-1 lg:w-64">
            <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search your products..."
              className="field-input h-10 pl-10"
            />
          </div>
          <button type="submit" className="btn-outline h-10 px-4">
            Search
          </button>
        </form>
      </div>

      {error && (
        <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading && !products ? (
        <TableSkeleton rows={6} />
      ) : products && products.length === 0 && !loading ? (
        <EmptyState
          icon={Package}
          title={
            status === "all" && !search
              ? "You haven't added any products yet"
              : "No products found for this view"
          }
          text={
            status === "all" && !search
              ? "Upload your first digital product, get it approved by an admin and start earning 90% on every sale."
              : "Try a different status tab or clear your search keyword."
          }
          action={
            <Link href="/dashboard/seller/products/add" className="btn-primary">
              <FilePlus2 className="size-4" /> Add Product
            </Link>
          }
        />
      ) : (
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Status</th>
                <th>Sales</th>
                <th>Rating</th>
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
                        <p className="line-clamp-2 max-w-72 font-semibold">{product.name}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {product.category} · {product.fileType.toUpperCase()} ·{" "}
                          {formatDate(product.createdAt)}
                        </p>
                        {product.status === "Rejected" && (
                          <p className="mt-1.5 max-w-80 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-700 dark:text-rose-400">
                            <span className="font-bold">Admin reason: </span>
                            {product.rejectionReason || "Does not meet marketplace guidelines"}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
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
                  <td className="whitespace-nowrap">
                    {product.reviewCount > 0 ? (
                      <>
                        <span className="font-semibold">{product.rating.toFixed(1)}</span>
                        <span className="text-xs text-muted-foreground">
                          {" "}
                          ({product.reviewCount})
                        </span>
                      </>
                    ) : (
                      <span className="text-xs text-muted-foreground">No reviews</span>
                    )}
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1.5">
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
                      <Link
                        href={`/dashboard/seller/products/${product.id}/edit`}
                        className="inline-flex size-9 items-center justify-center rounded-lg border border-border/70 text-muted-foreground transition hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                        title="Edit product"
                      >
                        <Pencil className="size-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(product)}
                        disabled={busyId === product.id}
                        className="inline-flex size-9 items-center justify-center rounded-lg border border-border/70 text-muted-foreground transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-600 disabled:opacity-50"
                        title={
                          product.status === "Approved" || product.totalSales > 0
                            ? "Archive product"
                            : "Delete product"
                        }
                      >
                        {product.status === "Approved" || product.totalSales > 0 ? (
                          <Archive className="size-4" />
                        ) : (
                          <Trash2 className="size-4" />
                        )}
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
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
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

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={willArchive ? "Archive this product?" : "Delete this product?"}
        description={
          pendingDelete
            ? willArchive
              ? `"${pendingDelete.name}" is Approved or already has sales, so it will be archived and hidden from the marketplace instead of permanently deleted. Existing buyers keep access.`
              : `"${pendingDelete.name}" will be permanently removed from PixelMart. This action cannot be undone.`
            : ""
        }
        confirmLabel={willArchive ? "Archive Product" : "Delete Product"}
        loading={Boolean(pendingDelete && busyId === pendingDelete.id)}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

export default function SellerProductsPage() {
  return (
    <Suspense fallback={<PixelLoader label="Loading your products..." />}>
      <SellerProductsContent />
    </Suspense>
  );
}
