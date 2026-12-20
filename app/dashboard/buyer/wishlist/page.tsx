"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { EmptyState, PageHeading, TableSkeleton } from "@/components/dashboard/ui";

export default function BuyerWishlistPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<Product[]>("/users/me/wishlist")
      .then((res) => setProducts(res.data))
      .catch((err: any) => setError(err.message || "Could not load your wishlist"));
  }, []);

  return (
    <div>
      <PageHeading
        title="My Wishlist"
        subtitle="Products you saved for later. Tap the heart on any product card to remove it."
        action={
          <Link href="/products" className="btn-outline h-10">
            Find More Products
          </Link>
        }
      />

      {error && (
        <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {!products && !error ? (
        <TableSkeleton rows={4} />
      ) : products && products.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          text="Save interesting products while exploring the marketplace so you can find them quickly here."
          action={
            <Link href="/products" className="btn-primary">
              Explore Products
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {(products || []).map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
