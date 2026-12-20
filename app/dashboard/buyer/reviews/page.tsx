"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { MessageSquare, Pencil, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Review } from "@/lib/types";
import { RatingStars } from "@/components/rating-stars";
import {
  EmptyState,
  Modal,
  PageHeading,
  TableSkeleton,
} from "@/components/dashboard/ui";
import { ConfirmDialog } from "@/components/confirm-dialog";

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Review | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Review | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<Review[]>("/reviews/my");
      setReviews(res.data);
      setError("");
    } catch (err: any) {
      setError(err.message || "Could not load your reviews");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openEdit(review: Review) {
    setEditing(review);
    setRating(review.rating);
    setComment(review.comment);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (comment.trim().length < 3) {
      toast.error("Please write a short review comment");
      return;
    }
    setSaving(true);
    try {
      await apiFetch(`/reviews/${editing.id}`, {
        method: "PATCH",
        body: { rating, comment: comment.trim() },
      });
      toast.success("Review updated successfully");
      setEditing(null);
      await load();
    } catch (err: any) {
      toast.error(err.message || "Could not update review");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    const review = pendingDelete;
    setDeletingId(review.id);
    try {
      await apiFetch(`/reviews/${review.id}`, { method: "DELETE" });
      toast.success("Review deleted");
      setPendingDelete(null);
      await load();
    } catch (err: any) {
      toast.error(err.message || "Could not delete review");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <PageHeading
        title="My Reviews"
        subtitle="Manage reviews you have written for products you purchased. Reviews can only be submitted for verified purchases."
        action={
          <Link href="/products" className="btn-outline h-10">
            Browse Products
          </Link>
        }
      />

      {error && (
        <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {!reviews && !error ? (
        <TableSkeleton rows={4} />
      ) : reviews && reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="You haven't written any reviews yet"
          text="After purchasing a product, open its details page and share your honest experience with other buyers."
          action={
            <Link href="/dashboard/buyer/purchases" className="btn-primary">
              View My Purchases
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {(reviews || []).map((review) => (
            <div key={review.id} className="pixel-card flex flex-col p-5">
              <div className="flex items-start gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    review.productThumbnail ||
                    "https://placehold.co/96x96?text=Product"
                  }
                  alt={review.productName}
                  className="size-16 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${review.productId}`}
                    className="line-clamp-1 font-bold hover:text-primary"
                  >
                    {review.productName}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <RatingStars rating={review.rating} size={14} />
                    <span className="text-xs text-muted-foreground">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                  Verified
                </span>
              </div>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                {review.comment}
              </p>
              <div className="mt-4 flex gap-2 border-t border-border/60 pt-4">
                <button
                  type="button"
                  onClick={() => openEdit(review)}
                  className="btn-outline h-9 flex-1 text-xs"
                >
                  <Pencil className="size-3.5" /> Edit Review
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(review)}
                  disabled={deletingId === review.id}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 px-3 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/10 disabled:opacity-50"
                >
                  <Trash2 className="size-3.5" />
                  {deletingId === review.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        title="Edit Your Review"
        onClose={() => setEditing(null)}
      >
        <form onSubmit={saveEdit} className="space-y-4">
          <div>
            <label className="field-label">Product</label>
            <p className="text-sm font-semibold">{editing?.productName}</p>
          </div>
          <div>
            <label className="field-label" htmlFor="edit-rating">
              Rating
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`${value} star`}
                  className="rounded-lg p-1 transition hover:scale-110"
                >
                  <Star
                    className={`size-7 ${
                      value <= rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground/40"
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-bold">{rating} / 5</span>
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="edit-comment">
              Review Comment
            </label>
            <textarea
              id="edit-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="field-textarea"
              required
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="btn-outline flex-1"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this review?"
        description={
          pendingDelete
            ? `Your review for "${pendingDelete.productName}" will be permanently deleted. This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Review"
        loading={Boolean(pendingDelete && deletingId === pendingDelete.id)}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
