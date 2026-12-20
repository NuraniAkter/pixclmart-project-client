"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Heart, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useAuth } from "@/components/providers/auth-provider";
import { RatingStars } from "@/components/rating-stars";

export function ProductCard({
  product,
  index = 0,
}: {
  product: Product;
  index?: number;
}) {
  const { user, refreshProfile } = useAuth();
  const inWishlist = Boolean(user?.wishlist?.includes(product.id));
  const discountPercent =
    product.discountPrice && product.regularPrice > product.discountPrice
      ? Math.round(
          ((product.regularPrice - product.discountPrice) / product.regularPrice) * 100
        )
      : 0;

  async function toggleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.info("Please login to save products to your wishlist");
      return;
    }
    try {
      const res = await apiFetch<{ inWishlist: boolean }>(
        `/users/me/wishlist/${product.id}`,
        { method: "POST" }
      );
      await refreshProfile();
      toast.success(res.message);
    } catch (error: any) {
      toast.error(error.message || "Could not update wishlist");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.3) }}
      whileHover={{ y: -6 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_10px_35px_-22px_rgba(67,56,202,0.45)] transition-shadow hover:shadow-[0_20px_45px_-22px_rgba(67,56,202,0.55)]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <Link href={`/products/${product.id}`} className="block h-full w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.thumbnail}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
            {product.category}
          </span>
          {discountPercent > 0 && (
            <span className="rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-slate-950">
              -{discountPercent}%
            </span>
          )}
        </div>
        {user?.role === "Buyer" && (
          <button
            type="button"
            onClick={toggleWishlist}
            aria-label="Toggle wishlist"
            className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow backdrop-blur transition hover:scale-110"
          >
            <Heart
              className={`size-4 ${inWishlist ? "fill-rose-500 text-rose-500" : ""}`}
            />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <RatingStars rating={product.rating} showValue reviewCount={product.reviewCount} />
          <span className="text-[11px] font-medium text-muted-foreground uppercase">
            {product.fileType}
          </span>
        </div>
        <Link href={`/products/${product.id}`} className="mt-2 block">
          <h3 className="line-clamp-2 min-h-[2.6rem] text-base leading-snug font-semibold transition group-hover:text-primary">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
          {product.shortDescription}
        </p>
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.sellerImage || `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(product.sellerName)}`}
            alt={product.sellerName}
            className="size-6 rounded-full object-cover"
          />
          <span className="truncate">{product.sellerName}</span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-extrabold text-primary">
                {formatCurrency(product.effectivePrice ?? product.regularPrice)}
              </span>
              {discountPercent > 0 && (
                <span className="text-xs text-muted-foreground line-through">
                  {formatCurrency(product.regularPrice)}
                </span>
              )}
            </div>
            <span className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
              <ShoppingCart className="size-3" /> {product.totalSales} sales
            </span>
          </div>
          <Link
            href={`/products/${product.id}`}
            className="inline-flex h-9 items-center rounded-xl bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            View Details
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
