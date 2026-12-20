"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BadgeCheck, Calendar, Package, Store } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { AppUser, Product } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { PageLoader } from "@/components/pixel-loader";

export default function SellerPublicProfilePage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [data, setData] = useState<{ seller: AppUser; products: Product[] } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    apiFetch<{ seller: AppUser; products: Product[] }>(`/users/sellers/${id}`)
      .then((res) => setData(res.data))
      .catch((err: any) => setError(err.message || "Seller not found"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader label="Loading seller profile..." />;
  if (error || !data) {
    return (
      <div className="pixel-container flex min-h-[50vh] flex-col items-center justify-center text-center">
        <h1 className="text-2xl font-bold">Seller not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error}</p>
      </div>
    );
  }

  const { seller, products } = data;

  return (
    <div>
      <section className="pixel-grid-bg border-b border-border/60">
        <div className="pixel-container flex flex-col items-start gap-6 py-12 sm:flex-row sm:items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={seller.image || `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(seller.name)}`}
            alt={seller.name}
            className="size-24 rounded-3xl border-4 border-card object-cover shadow-xl"
          />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                <Store className="size-3.5" /> PixelMart Creator
              </span>
              {seller.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  <BadgeCheck className="size-3.5" /> Verified Seller
                </span>
              )}
            </div>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{seller.name}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {seller.bio || "This creator hasn't added a bio yet, but their products speak for themselves."}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Package className="size-4 text-primary" /> {products.length} approved products
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-4 text-primary" /> Joined {formatDate(seller.createdAt)}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="pixel-container py-10">
        <h2 className="text-2xl font-black tracking-tight">Approved Product Listings</h2>
        {products.length === 0 ? (
          <div className="pixel-card mt-5 p-10 text-center text-sm text-muted-foreground">
            This seller has no approved products yet.
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
