"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Check,
  Download,
  FileText,
  Heart,
  RefreshCw,
  ShoppingCart,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Product, Review } from "@/lib/types";
import { useAuth } from "@/components/providers/auth-provider";
import { useCart } from "@/components/providers/cart-provider";
import { RatingStars } from "@/components/rating-stars";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { PageLoader } from "@/components/pixel-loader";

interface Eligibility {
  purchased: boolean;
  canReview: boolean;
  isOwner: boolean;
  existingReview: Review | null;
}

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const { user, refreshProfile, loading: authLoading } = useAuth();
  const { addProduct, isInCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState("");
  const [eligibility, setEligibility] = useState<Eligibility | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [editing, setEditing] = useState(false);
  const [savingReview, setSavingReview] = useState(false);
  const [pendingReviewDelete, setPendingReviewDelete] = useState<string | null>(null);
  const [deletingReview, setDeletingReview] = useState(false);

  const loadProduct = useCallback(async () => {
    if (!id) return;
    setError("");
    try {
      const res = await apiFetch<Product>(`/products/${id}`);
      setProduct(res.data);
      setActiveImage((prev) => prev || res.data.thumbnail);
    } catch (err: any) {
      setError(err.message || "Product not found");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadEligibility = useCallback(async () => {
    if (!id || !user || user.role !== "Buyer") {
      setEligibility(null);
      return;
    }
    try {
      const res = await apiFetch<Eligibility>(`/reviews/eligibility/${id}`);
      setEligibility(res.data);
    } catch {
      setEligibility(null);
    }
  }, [id, user]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  useEffect(() => {
    if (!authLoading) loadEligibility();
  }, [authLoading, loadEligibility]);

  function requireLogin() {
    router.push(`/login?redirect=${encodeURIComponent(`/products/${id}`)}`);
  }

  function handleAddToCart() {
    if (!product) return;
    if (!user) return requireLogin();
    if (user.role !== "Buyer") {
      toast.error("Only Buyer accounts can purchase products");
      return;
    }
    addProduct(product);
    toast.success("Added to cart");
  }

  function handleBuyNow() {
    if (!product) return;
    if (!user) return requireLogin();
    if (user.role !== "Buyer") {
      toast.error("Only Buyer accounts can purchase products");
      return;
    }
    addProduct(product);
    router.push(`/checkout?buy=${product.id}`);
  }

  async function toggleWishlist() {
    if (!product) return;
    if (!user) return requireLogin();
    try {
      const res = await apiFetch<{ inWishlist: boolean }>(
        `/users/me/wishlist/${product.id}`,
        { method: "POST" }
      );
      await refreshProfile();
      toast.success(res.message);
    } catch (err: any) {
      toast.error(err.message || "Could not update wishlist");
    }
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;
    setSavingReview(true);
    try {
      if (editing && eligibility?.existingReview) {
        await apiFetch(`/reviews/${eligibility.existingReview.id}`, {
          method: "PATCH",
          body: { rating: reviewRating, comment: reviewComment },
        });
        toast.success("Review updated successfully");
      } else {
        await apiFetch("/reviews", {
          method: "POST",
          body: {
            productId: product.id,
            rating: reviewRating,
            comment: reviewComment,
          },
        });
        toast.success("Review submitted successfully");
      }
      setReviewComment("");
      setEditing(false);
      await Promise.all([loadProduct(), loadEligibility()]);
    } catch (err: any) {
      toast.error(err.message || "Could not save review");
    } finally {
      setSavingReview(false);
    }
  }

  function removeReview(reviewId: string) {
    setPendingReviewDelete(reviewId);
  }

  async function confirmRemoveReview() {
    if (!pendingReviewDelete) return;
    setDeletingReview(true);
    try {
      await apiFetch(`/reviews/${pendingReviewDelete}`, { method: "DELETE" });
      toast.success("Review deleted");
      setPendingReviewDelete(null);
      await Promise.all([loadProduct(), loadEligibility()]);
    } catch (err: any) {
      toast.error(err.message || "Could not delete review");
    } finally {
      setDeletingReview(false);
    }
  }

  if (loading) return <PageLoader label="Loading product details..." />;

  if (error || !product) {
    return (
      <div className="pixel-container flex min-h-[55vh] flex-col items-center justify-center text-center">
        <h1 className="text-2xl font-bold">Product not available</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {error || "This product may have been removed or is awaiting approval."}
        </p>
        <Link href="/products" className="btn-primary mt-5">
          Back to Explore Products
        </Link>
      </div>
    );
  }

  const images = Array.from(new Set([product.thumbnail, ...(product.previewImages || [])])).filter(Boolean);
  const reviews = product.reviews || [];
  const discountPercent =
    product.discountPrice && product.regularPrice > product.discountPrice
      ? Math.round(((product.regularPrice - product.discountPrice) / product.regularPrice) * 100)
      : 0;
  const inWishlist = Boolean(user?.wishlist?.includes(product.id));
  const existingReview = eligibility?.existingReview || null;

  return (
    <div>
      <div className="pixel-container pt-8">
        <Link href="/products" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary">
          <ArrowLeft className="size-4" /> Back to products
        </Link>
      </div>

      <section className="pixel-container grid gap-8 py-8 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Gallery */}
        <div>
          <div className="overflow-hidden rounded-3xl border border-border/70 bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeImage || product.thumbnail}
              alt={product.name}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-3">
              {images.map((image) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setActiveImage(image)}
                  className={`overflow-hidden rounded-xl border-2 transition ${
                    activeImage === image ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image} alt="Preview" className="aspect-[4/3] w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              {product.category}
            </span>
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold uppercase">
              {product.fileType}
            </span>
            {product.totalSales > 0 && (
              <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
                {product.totalSales} sales
              </span>
            )}
          </div>
          <h1 className="mt-3 text-3xl font-black leading-tight tracking-tight sm:text-4xl">
            {product.name}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <RatingStars rating={product.rating} size={16} showValue reviewCount={product.reviewCount} />
            <span className="text-muted-foreground">·</span>
            <span className="text-muted-foreground">Updated {formatDate(product.updatedAt || product.createdAt)}</span>
          </div>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            {product.shortDescription}
          </p>

          <div className="mt-6 flex flex-wrap items-end gap-3 rounded-2xl border border-border/70 bg-card p-5">
            <span className="text-4xl font-black text-primary">
              {formatCurrency(product.effectivePrice ?? product.regularPrice)}
            </span>
            {discountPercent > 0 && (
              <>
                <span className="pb-1 text-base text-muted-foreground line-through">
                  {formatCurrency(product.regularPrice)}
                </span>
                <span className="mb-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-slate-950">
                  Save {discountPercent}%
                </span>
              </>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={handleBuyNow} className="btn-primary flex-1 min-w-40">
              Buy Now
            </button>
            <button type="button" onClick={handleAddToCart} className="btn-outline flex-1 min-w-40">
              {isInCart(product.id) ? <Check className="size-4" /> : <ShoppingCart className="size-4" />}
              {isInCart(product.id) ? "In Cart" : "Add to Cart"}
            </button>
            {user?.role === "Buyer" && (
              <button
                type="button"
                onClick={toggleWishlist}
                aria-label="Toggle wishlist"
                className="btn-outline w-12 px-0"
              >
                <Heart className={`size-4 ${inWishlist ? "fill-rose-500 text-rose-500" : ""}`} />
              </button>
            )}
          </div>
          {!user && (
            <p className="mt-2 text-xs text-muted-foreground">
              Guests can browse freely — login is required to purchase or download.
            </p>
          )}

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border/70 bg-card p-3">
              <FileText className="size-4 text-primary" />
              <p className="mt-1.5 text-[11px] uppercase tracking-wide text-muted-foreground">File Type</p>
              <p className="text-sm font-semibold uppercase">{product.fileType}</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-card p-3">
              <Download className="size-4 text-primary" />
              <p className="mt-1.5 text-[11px] uppercase tracking-wide text-muted-foreground">File Size</p>
              <p className="text-sm font-semibold">{product.fileSize}</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-card p-3">
              <RefreshCw className="size-4 text-primary" />
              <p className="mt-1.5 text-[11px] uppercase tracking-wide text-muted-foreground">Delivery</p>
              <p className="text-sm font-semibold">Instant Download</p>
            </div>
          </div>

          <Link
            href={`/sellers/${product.sellerId}`}
            className="mt-5 flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3.5 transition hover:border-primary/40"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.sellerImage || `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(product.sellerName)}`}
              alt={product.sellerName}
              className="size-12 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Created by</p>
              <p className="truncate font-bold">{product.sellerName}</p>
            </div>
            <span className="text-xs font-semibold text-primary">View profile →</span>
          </Link>
        </div>
      </section>

      {/* Description + details */}
      <section className="pixel-container grid gap-6 py-6 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="pixel-card p-6 sm:p-8">
          <h2 className="text-xl font-black tracking-tight">Full Description</h2>
          <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
            {product.description}
          </div>
        </div>
        <div className="space-y-4">
          <div className="pixel-card p-5">
            <h3 className="text-sm font-bold uppercase tracking-wide">Tags</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/products?q=${encodeURIComponent(tag)}`}
                  className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground transition hover:bg-primary/10 hover:text-primary"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          </div>
          <div className="pixel-card p-5 text-sm">
            <h3 className="text-sm font-bold uppercase tracking-wide">Product Information</h3>
            <dl className="mt-3 space-y-2 text-muted-foreground">
              <div className="flex justify-between gap-3">
                <dt>Last updated</dt>
                <dd className="flex items-center gap-1.5 font-medium text-foreground">
                  <Calendar className="size-3.5" /> {formatDate(product.updatedAt || product.createdAt)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Category</dt>
                <dd className="font-medium text-foreground">{product.category}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Licensed for</dt>
                <dd className="font-medium text-foreground">Personal &amp; Commercial</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="pixel-container scroll-mt-24 py-10">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-2xl font-black tracking-tight">
                Customer Reviews ({reviews.length})
              </h2>
              <RatingStars rating={product.rating} showValue size={16} />
            </div>
            {reviews.length === 0 ? (
              <div className="pixel-card mt-4 p-8 text-center text-sm text-muted-foreground">
                No reviews yet. Verified buyers can be the first to share their experience.
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {reviews.map((review) => {
                  const isMine = user?.id === review.buyerId;
                  return (
                    <div key={review.id} className="pixel-card p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={review.buyerImage || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(review.buyerName)}`}
                            alt={review.buyerName}
                            className="size-10 rounded-full object-cover"
                          />
                          <div>
                            <p className="text-sm font-bold">{review.buyerName}</p>
                            <div className="mt-0.5 flex items-center gap-2">
                              <RatingStars rating={review.rating} size={13} />
                              {review.verifiedPurchase && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                                  <BadgeCheck className="size-3.5" /> Verified Purchase
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{review.comment}</p>
                      {isMine && (
                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(true);
                              setReviewRating(review.rating);
                              setReviewComment(review.comment);
                            }}
                            className="btn-outline h-8 px-3 text-xs"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => removeReview(review.id)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rose-500/30 px-3 text-xs font-semibold text-rose-600 hover:bg-rose-500/10"
                          >
                            <Trash2 className="size-3.5" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <div className="pixel-card sticky top-24 p-5 sm:p-6">
              <h3 className="text-lg font-bold">
                {existingReview ? (editing ? "Edit Your Review" : "Your Review") : "Write a Review"}
              </h3>
              {!user ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  <Link href={`/login?redirect=${encodeURIComponent(`/products/${product.id}`)}`} className="font-semibold text-primary hover:underline">
                    Login
                  </Link>{" "}
                  as a verified buyer to leave a review.
                </p>
              ) : user.role !== "Buyer" ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  {user.role === "Seller" && user.id === product.sellerId
                    ? "You cannot review your own product."
                    : "Only Buyer accounts can submit product reviews."}
                </p>
              ) : existingReview && !editing ? (
                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Star className="size-4 fill-amber-400 text-amber-400" />
                    <span className="font-bold">{existingReview.rating} / 5</span>
                  </div>
                  <p className="text-muted-foreground">{existingReview.comment}</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(true);
                        setReviewRating(existingReview.rating);
                        setReviewComment(existingReview.comment);
                      }}
                      className="btn-outline h-9 flex-1 text-xs"
                    >
                      Edit Review
                    </button>
                    <button
                      type="button"
                      onClick={() => removeReview(existingReview.id)}
                      className="btn-outline h-9 flex-1 text-xs text-rose-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ) : eligibility?.canReview || editing ? (
                <form onSubmit={submitReview} className="mt-4 space-y-4">
                  <div>
                    <label className="field-label">Rating</label>
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className="field-input"
                    >
                      {[5, 4, 3, 2, 1].map((value) => (
                        <option key={value} value={value}>
                          {value} {value === 1 ? "star" : "stars"}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="field-label">Your Review</label>
                    <textarea
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share what you liked about this product..."
                      className="field-textarea"
                      required
                    />
                  </div>
                  <div className="flex gap-2">
                    {editing && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(false);
                          setReviewComment("");
                        }}
                        className="btn-outline flex-1"
                      >
                        Cancel
                      </button>
                    )}
                    <button type="submit" disabled={savingReview} className="btn-primary flex-1">
                      {savingReview ? "Saving..." : editing ? "Update Review" : "Submit Review"}
                    </button>
                  </div>
                </form>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  {eligibility?.purchased
                    ? "You have already reviewed this product."
                    : "Only verified purchasers can review this product. Buy and complete payment to unlock reviews."}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingReviewDelete)}
        title="Delete this review?"
        description="This review will be permanently deleted from the product page. This action cannot be undone."
        confirmLabel="Delete Review"
        loading={deletingReview}
        onConfirm={confirmRemoveReview}
        onCancel={() => setPendingReviewDelete(null)}
      />
    </div>
  );
}
