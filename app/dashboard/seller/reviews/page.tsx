"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MessageSquare, Star } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Review } from "@/lib/types";
import { RatingStars } from "@/components/rating-stars";
import { EmptyState, PageHeading, TableSkeleton } from "@/components/dashboard/ui";

export default function SellerReviewsPage() {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [error, setError] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");

  useEffect(() => {
    apiFetch<Review[]>("/seller/reviews")
      .then((res) => setReviews(res.data))
      .catch((err: any) => setError(err.message || "Could not load reviews"));
  }, []);

  const filtered = useMemo(() => {
    const list = reviews || [];
    if (ratingFilter === "all") return list;
    return list.filter((review) => review.rating === Number(ratingFilter));
  }, [reviews, ratingFilter]);

  const average = useMemo(() => {
    const list = reviews || [];
    if (!list.length) return 0;
    return list.reduce((sum, review) => sum + Number(review.rating || 0), 0) / list.length;
  }, [reviews]);

  return (
    <div>
      <PageHeading
        title="Customer Reviews"
        subtitle="Honest feedback from verified buyers of your products. Reviews can only be written by buyers who purchased the product."
        action={
          <Link href="/dashboard/seller/products" className="btn-outline h-10">
            My Products
          </Link>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border/70 bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Average Rating
          </p>
          <p className="mt-2 text-3xl font-black text-primary">
            {average > 0 ? average.toFixed(2) : "—"}
          </p>
          <div className="mt-2">
            <RatingStars rating={average} size={15} />
          </div>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Total Reviews
          </p>
          <p className="mt-2 text-3xl font-black">{reviews?.length ?? "—"}</p>
          <p className="mt-1 text-xs text-muted-foreground">Across all your products</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-5">
          <label className="field-label" htmlFor="rating-filter">
            Filter by Rating
          </label>
          <select
            id="rating-filter"
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="field-input h-10"
          >
            <option value="all">All ratings</option>
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>
                {value} star{value === 1 ? "" : "s"}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {!reviews && !error ? (
        <TableSkeleton rows={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={
            reviews && reviews.length > 0
              ? "No reviews match this rating"
              : "No reviews yet"
          }
          text={
            reviews && reviews.length > 0
              ? "Choose another star rating to see more feedback."
              : "Once buyers purchase and review your products, their feedback will appear here."
          }
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filtered.map((review) => (
            <div key={review.id} className="pixel-card p-5">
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
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                        <Star className="size-2.5 fill-current" /> Verified Buyer
                      </span>
                    </div>
                  </div>
                </div>
                <span className="text-xs whitespace-nowrap text-muted-foreground">
                  {formatDate(review.createdAt)}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                “{review.comment}”
              </p>
              <Link
                href={`/products/${review.productId}`}
                className="mt-3 inline-block text-xs font-semibold text-primary hover:underline"
              >
                on {review.productName}
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
