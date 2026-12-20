"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { MessageSquare, RefreshCw, Search, ShieldAlert, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { Review } from "@/lib/types";
import { RatingStars } from "@/components/rating-stars";
import {
  EmptyState,
  Modal,
  PageHeading,
  StatCard,
  TableSkeleton,
} from "@/components/dashboard/ui";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [error, setError] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState<Review | null>(null);
  const [reason, setReason] = useState("");
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (ratingFilter !== "all") params.set("rating", ratingFilter);
    if (search) params.set("search", search);
    try {
      const res = await apiFetch<Review[]>(`/admin/reviews?${params.toString()}`);
      setReviews(res.data);
    } catch (err: any) {
      setError(err.message || "Could not load reviews");
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [ratingFilter, search]);

  useEffect(() => {
    load();
  }, [load]);

  async function confirmDelete(e: React.FormEvent) {
    e.preventDefault();
    if (!target) return;
    if (reason.trim().length < 3) {
      toast.error("A moderation reason is required (min 3 characters)");
      return;
    }
    setDeleting(true);
    try {
      const res = await apiFetch<{ id: string; moderationReason: string }>(
        `/admin/reviews/${target.id}`,
        {
          method: "DELETE",
          body: { moderationReason: reason.trim() },
        }
      );
      toast.success(res.message || "Review removed successfully");
      setTarget(null);
      setReason("");
      await load();
    } catch (err: any) {
      toast.error(err.message || "Could not remove review");
    } finally {
      setDeleting(false);
    }
  }

  const list = reviews || [];
  const average =
    list.length > 0
      ? list.reduce((sum, review) => sum + Number(review.rating || 0), 0) / list.length
      : 0;

  return (
    <div>
      <PageHeading
        title="Review Moderation"
        subtitle="Monitor product reviews across the marketplace. Removing a review requires a recorded moderation reason."
        action={
          <button type="button" onClick={() => load()} className="btn-outline h-10">
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Reviews Shown"
          value={list.length}
          hint="Matching current filters"
          icon={MessageSquare}
          tone="primary"
        />
        <StatCard
          label="Average Rating"
          value={list.length ? `${average.toFixed(2)} / 5` : "—"}
          hint="Across filtered reviews"
          icon={Star}
          tone="amber"
        />
        <StatCard
          label="Verified Reviews"
          value={list.filter((review) => review.verifiedPurchase).length}
          hint="From confirmed purchases"
          icon={ShieldAlert}
          tone="emerald"
        />
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_170px_auto]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(searchInput.trim());
          }}
          className="relative"
        >
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search buyer, product or comment..."
            className="field-input h-11 pl-10"
          />
        </form>
        <select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          className="field-input h-11"
          aria-label="Filter by rating"
        >
          <option value="all">All ratings</option>
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value} star{value === 1 ? "" : "s"}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            setSearch(searchInput.trim());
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

      {!reviews && !error ? (
        <TableSkeleton rows={5} />
      ) : list.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No reviews found"
          text="Try clearing the rating filter or search keyword. Reviews written by verified buyers will appear here."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {list.map((review) => (
            <div key={review.id} className="pixel-card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      review.buyerImage ||
                      `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(review.buyerName)}`
                    }
                    alt={review.buyerName}
                    className="size-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-bold">{review.buyerName}</p>
                    <div className="mt-0.5 flex items-center gap-2">
                      <RatingStars rating={review.rating} size={13} />
                      {review.verifiedPurchase && (
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                          Verified Purchase
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <span className="text-xs whitespace-nowrap text-muted-foreground">
                  {formatDateTime(review.createdAt)}
                </span>
              </div>

              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                “{review.comment}”
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
                <Link
                  href={`/products/${review.productId}`}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  {review.productName}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setTarget(review);
                    setReason("");
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-500/30 px-3 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/10"
                >
                  <Trash2 className="size-3.5" /> Remove Review
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(target)}
        title="Remove Review"
        onClose={() => setTarget(null)}
      >
        {target && (
          <form onSubmit={confirmDelete} className="space-y-4">
            <div className="rounded-2xl bg-muted/50 p-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold">{target.buyerName}</p>
                <RatingStars rating={target.rating} size={13} />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">on {target.productName}</p>
              <p className="mt-2 text-muted-foreground">“{target.comment}”</p>
            </div>
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-400">
              This review will be permanently deleted and the product rating will be
              recalculated. This action cannot be undone.
            </div>
            <div>
              <label className="field-label" htmlFor="moderation-reason">
                Moderation Reason (required)
              </label>
              <textarea
                id="moderation-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Contains abusive language or spam / promotional links..."
                className="field-textarea"
              />
              <p className="mt-1 text-[11px] text-muted-foreground">
                The reason is stored with the moderation action for audit purposes.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTarget(null)}
                className="btn-outline flex-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={deleting}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
              >
                <Trash2 className="size-4" /> {deleting ? "Removing..." : "Remove Review"}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
