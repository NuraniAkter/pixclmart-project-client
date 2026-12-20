"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Filter, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Category, Meta, Product } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { PixelLoader } from "@/components/pixel-loader";
import { AiRecommender } from "@/components/ai-recommender";

const FILE_TYPES = ["zip", "pdf", "fig", "psd", "ai", "sketch", "rar", "mp4", "mp3", "other"];
const SORTS = [
  { value: "newest", label: "Recently Added" },
  { value: "best_selling", label: "Best Selling" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
];

function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "all";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const minRating = searchParams.get("minRating") || "";
  const fileType = searchParams.get("fileType") || "all";
  const sort = searchParams.get("sort") || "newest";
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

  const [searchInput, setSearchInput] = useState(q);
  const [minInput, setMinInput] = useState(minPrice);
  const [maxInput, setMaxInput] = useState(maxPrice);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 12, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => setSearchInput(q), [q]);
  useEffect(() => setMinInput(minPrice), [minPrice]);
  useEffect(() => setMaxInput(maxPrice), [maxPrice]);

  useEffect(() => {
    apiFetch<Category[]>("/categories")
      .then((res) => setCategories(res.data))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const params = new URLSearchParams(queryString);
    params.set("limit", "12");
    apiFetch<Product[]>(`/products?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setProducts(res.data);
        const m = res.meta as unknown as Meta | undefined;
        setMeta(
          m || {
            total: res.data.length,
            page: 1,
            limit: 12,
            totalPages: 1,
          }
        );
      })
      .catch((err: any) => {
        if (!active) return;
        setError(err.message || "Could not load products");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [queryString]);

  function updateParams(patch: Record<string, string | number | null>, resetPage = true) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "" || value === "all") next.delete(key);
      else next.set(key, String(value));
    }
    if (resetPage && !("page" in patch)) next.delete("page");
    const qs = next.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    updateParams({ q: searchInput.trim() || null });
  }

  function applyPrice(e: React.FormEvent) {
    e.preventDefault();
    updateParams({ minPrice: minInput || null, maxPrice: maxInput || null });
  }

  const hasFilters =
    q || category !== "all" || minPrice || maxPrice || minRating || fileType !== "all" || sort !== "newest";

  const filterPanel = (
    <div className="space-y-5">
      <div>
        <label className="field-label">Category</label>
        <select
          value={category}
          onChange={(e) => updateParams({ category: e.target.value })}
          className="field-input"
        >
          <option value="all">All categories</option>
          {categories.map((cat) => (
            <option key={cat.name} value={cat.name}>
              {cat.name} ({cat.count})
            </option>
          ))}
        </select>
      </div>
      <form onSubmit={applyPrice}>
        <label className="field-label">Price Range (USD)</label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            step="1"
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
            placeholder="Min"
            className="field-input"
          />
          <span className="text-muted-foreground">—</span>
          <input
            type="number"
            min="0"
            step="1"
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
            placeholder="Max"
            className="field-input"
          />
        </div>
        <button type="submit" className="btn-outline mt-2 h-9 w-full text-xs">
          Apply Price
        </button>
      </form>
      <div>
        <label className="field-label">Minimum Rating</label>
        <select
          value={minRating}
          onChange={(e) => updateParams({ minRating: e.target.value })}
          className="field-input"
        >
          <option value="">Any rating</option>
          <option value="4">4 stars &amp; up</option>
          <option value="3">3 stars &amp; up</option>
          <option value="2">2 stars &amp; up</option>
          <option value="1">1 star &amp; up</option>
        </select>
      </div>
      <div>
        <label className="field-label">File Type</label>
        <select
          value={fileType}
          onChange={(e) => updateParams({ fileType: e.target.value })}
          className="field-input"
        >
          <option value="all">All file types</option>
          {FILE_TYPES.map((type) => (
            <option key={type} value={type}>
              {type.toUpperCase()}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="field-label">Sort By</label>
        <select
          value={sort}
          onChange={(e) => updateParams({ sort: e.target.value === "newest" ? null : e.target.value })}
          className="field-input"
        >
          {SORTS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      {hasFilters && (
        <button
          type="button"
          onClick={() => router.push("/products")}
          className="btn-outline h-9 w-full text-xs text-rose-600"
        >
          <RotateCcw className="size-3.5" /> Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div>
      <section className="pixel-grid-bg border-b border-border/60">
        <div className="pixel-container py-12 sm:py-16">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Marketplace catalog
          </p>
          <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">Explore Products</h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Search, filter and sort approved digital products from independent
            PixelMart creators.
          </p>
          <form onSubmit={submitSearch} className="mt-6 flex flex-col gap-2 sm:flex-row sm:max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by product name, description or tags..."
                className="field-input h-12 rounded-2xl pl-10"
              />
            </div>
            <button type="submit" className="btn-primary h-12 rounded-2xl px-6">
              Search
            </button>
          </form>
        </div>
      </section>

      <div className="pixel-container py-8 sm:py-10">
        <AiRecommender />

        <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
          {/* Desktop filters */}
          <aside className="hidden lg:block">
            <div className="pixel-card sticky top-24 p-5">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider">
                <Filter className="size-4 text-primary" /> Filters
              </h2>
              {filterPanel}
            </div>
          </aside>

          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-bold text-foreground">{products.length}</span> of{" "}
                <span className="font-bold text-foreground">{meta.total}</span> products
                {q && (
                  <>
                    {" "}for <span className="font-semibold text-primary">“{q}”</span>
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={() => setShowFilters(true)}
                className="btn-outline h-10 lg:hidden"
              >
                <SlidersHorizontal className="size-4" /> Filters
              </button>
            </div>

            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="h-96 animate-pulse rounded-2xl bg-muted" />
                ))}
              </div>
            ) : error ? (
              <div className="pixel-card p-10 text-center">
                <h3 className="text-lg font-bold">Could not load products</h3>
                <p className="mt-2 text-sm text-muted-foreground">{error}</p>
              </div>
            ) : products.length === 0 ? (
              <div className="pixel-card flex flex-col items-center justify-center p-12 text-center">
                <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-2xl">
                  🔍
                </div>
                <h3 className="mt-4 text-xl font-bold">No products match your search</h3>
                <p className="mt-2 max-w-md text-sm text-muted-foreground">
                  Try a different keyword, remove some filters, or reset your search to
                  browse all approved products.
                </p>
                <button onClick={() => router.push("/products")} className="btn-primary mt-5">
                  Clear Search &amp; Filters
                </button>
              </div>
            ) : (
              <>
                <motion.div
                  layout
                  className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
                >
                  <AnimatePresence mode="popLayout">
                    {products.map((product, index) => (
                      <ProductCard key={product.id} product={product} index={index} />
                    ))}
                  </AnimatePresence>
                </motion.div>

                {meta.totalPages > 1 && (
                  <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => updateParams({ page: page - 1 }, false)}
                      className="btn-outline h-10 px-4 disabled:opacity-40"
                    >
                      Previous
                    </button>
                    {Array.from({ length: meta.totalPages }).map((_, index) => {
                      const pageNumber = index + 1;
                      return (
                        <button
                          key={pageNumber}
                          type="button"
                          onClick={() => updateParams({ page: pageNumber }, false)}
                          className={`size-10 rounded-xl text-sm font-semibold transition ${
                            pageNumber === meta.page
                              ? "bg-primary text-primary-foreground"
                              : "border border-border bg-background hover:bg-muted"
                          }`}
                        >
                          {pageNumber}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      disabled={page >= meta.totalPages}
                      onClick={() => updateParams({ page: page + 1 }, false)}
                      className="btn-outline h-10 px-4 disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {showFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowFilters(false)} />
          <div className="absolute top-0 right-0 h-full w-80 max-w-full overflow-y-auto bg-background p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Filters</h2>
              <button
                type="button"
                onClick={() => setShowFilters(false)}
                className="rounded-lg p-2 hover:bg-muted"
              >
                <X className="size-5" />
              </button>
            </div>
            {filterPanel}
            <button
              type="button"
              onClick={() => setShowFilters(false)}
              className="btn-primary mt-5 w-full"
            >
              Show Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ExploreProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <PixelLoader label="Loading products..." />
        </div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
