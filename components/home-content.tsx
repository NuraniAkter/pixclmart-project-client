"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Code2,
  Download,
  LayoutTemplate,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { HomeData } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { RatingStars } from "@/components/rating-stars";
import { AiRecommender } from "@/components/ai-recommender";
import { PixelLoader } from "@/components/pixel-loader";
import { formatCurrency } from "@/lib/format";

const assetPreviews = [
  { icon: LayoutTemplate, label: "Website Templates", price: "$49", color: "from-indigo-500 to-violet-500" },
  { icon: Palette, label: "UI Kits", price: "$29", color: "from-amber-400 to-orange-500" },
  { icon: Code2, label: "Source Code", price: "$79", color: "from-cyan-500 to-blue-600" },
  { icon: BookOpen, label: "E-books", price: "$19", color: "from-rose-500 to-pink-600" },
];

export default function HomeContent({ initialData }: { initialData: HomeData | null }) {
  const router = useRouter();
  const [data, setData] = useState<HomeData | null>(initialData);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const res = await apiFetch<HomeData>("/home");
      setData(res.data);
    } catch (err: any) {
      setError(err.message || "Could not load the marketplace");
    }
  }, []);

  useEffect(() => {
    if (!initialData) void load();
  }, [initialData, load]);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  }

  if (error) {
    return (
      <div className="pixel-container flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h1 className="text-2xl font-bold">Marketplace temporarily unavailable</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">{error}</p>
        <button onClick={load} className="btn-primary mt-5">
          Retry
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <PixelLoader label="Preparing the PixelMart marketplace..." />
      </div>
    );
  }

  return (
    <div className="overflow-hidden">
      {/* HERO */}
      <section className="pixel-grid-bg relative border-b border-border/60">
        <div className="pointer-events-none absolute -top-24 -left-24 size-80 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute top-10 right-0 size-96 rounded-full bg-amber-400/20 blur-3xl" />
        <div className="pixel-container relative grid items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div>
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary"
            >
              <Sparkles className="size-3.5" /> Creator-first digital marketplace
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="mt-5 text-4xl leading-[1.08] font-black tracking-tight sm:text-5xl lg:text-6xl"
            >
              Premium digital assets,
              <span className="pixel-gradient-text block">ready to ship.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16 }}
              className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
            >
              Discover website templates, UI kits, source code, illustrations, e-books
              and creative downloads from independent creators — or open your own store
              and start earning.
            </motion.p>

            <motion.form
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22 }}
              onSubmit={submitSearch}
              className="mt-7 flex flex-col gap-2 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products, creators, software or asset type..."
                  className="field-input h-12 rounded-2xl pl-10"
                  aria-label="Search products"
                />
              </div>
              <button type="submit" className="btn-primary h-12 rounded-2xl px-6">
                Search <ArrowRight className="size-4" />
              </button>
            </motion.form>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>Popular:</span>
              {["UI kit", "Next.js template", "Source code", "Illustration"].map((tag) => (
                <Link
                  key={tag}
                  href={`/products?q=${encodeURIComponent(tag)}`}
                  className="rounded-full border border-border/70 bg-background/70 px-3 py-1 font-medium transition hover:border-primary hover:text-primary"
                >
                  {tag}
                </Link>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-8 flex flex-wrap items-center gap-6"
            >
              <Link href="/products" className="btn-outline">
                Explore Products <ArrowRight className="size-4" />
              </Link>
              <div className="flex items-center gap-6">
                <div>
                  <p className="text-2xl font-black">{data.stats.totalProducts}+</p>
                  <p className="text-xs text-muted-foreground">Digital products</p>
                </div>
                <div>
                  <p className="text-2xl font-black">{data.stats.totalCreators}+</p>
                  <p className="text-xs text-muted-foreground">Creators</p>
                </div>
                <div>
                  <p className="text-2xl font-black">{data.stats.paidOrders}+</p>
                  <p className="text-xs text-muted-foreground">Happy orders</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Visual preview collage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15, duration: 0.6 }}
            className="relative grid grid-cols-2 gap-4"
          >
            {assetPreviews.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.label}
                  animate={{ y: index % 2 === 0 ? [0, -8, 0] : [0, 8, 0] }}
                  transition={{ duration: 4.5 + index, repeat: Infinity, ease: "easeInOut" }}
                  className="rounded-2xl border border-border/70 bg-card/90 p-4 shadow-[0_20px_50px_-30px_rgba(67,56,202,0.6)] backdrop-blur"
                >
                  <div className={`flex aspect-[4/3] items-center justify-center rounded-xl bg-gradient-to-br ${item.color}`}>
                    <Icon className="size-12 text-white/90" />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">{item.label}</p>
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
                      {item.price}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Star className="size-3 fill-amber-400 text-amber-400" /> 4.9 · Instant download
                  </div>
                </motion.div>
              );
            })}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="col-span-2 flex items-center justify-between rounded-2xl border border-primary/20 bg-primary px-5 py-4 text-primary-foreground shadow-[0_20px_50px_-25px_oklch(0.47_0.23_277/0.9)]"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider opacity-80">Secure checkout</p>
                <p className="text-lg font-extrabold">Stripe protected payments</p>
              </div>
              <Zap className="size-9 opacity-90" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="pixel-container py-16 sm:py-20">
        <Reveal>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Hand-picked</p>
              <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Featured Products</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Six standout approved products from our marketplace creators.
              </p>
            </div>
            <Link href="/products" className="btn-outline h-10">
              View all products <ArrowRight className="size-4" />
            </Link>
          </div>
        </Reveal>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.featured.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </section>

      {/* AI RECOMMENDER */}
      <section className="pixel-container pb-16 sm:pb-20">
        <Reveal>
          <AiRecommender />
        </Reveal>
      </section>

      {/* TRENDING */}
      <section className="border-y border-border/60 bg-card/50 py-16 sm:py-20">
        <div className="pixel-container">
          <Reveal>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-primary">
                  <TrendingUp className="size-3.5" /> Trending now
                </p>
                <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Trending Products</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Ranked by real sales across PixelMart.
                </p>
              </div>
            </div>
          </Reveal>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {data.trending.slice(0, 4).map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* RECENT + BEST SELLING */}
      <section className="pixel-container grid gap-10 py-16 sm:py-20 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <Reveal>
            <h2 className="text-2xl font-black tracking-tight sm:text-3xl">Recently Added</h2>
            <p className="mt-1 text-sm text-muted-foreground">Fresh assets just approved by our team.</p>
          </Reveal>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {data.recent.slice(0, 4).map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        </div>
        <Reveal delay={0.1}>
          <div className="h-full rounded-3xl border border-border/70 bg-card p-6">
            <h2 className="text-2xl font-black tracking-tight">Best-Selling Assets</h2>
            <p className="mt-1 text-sm text-muted-foreground">What creators are buying most.</p>
            <div className="mt-5 space-y-3">
              {data.bestSellers.map((product, index) => (
                <Link
                  key={product.id}
                  href={`/products/${product.id}`}
                  className="group flex items-center gap-3 rounded-2xl border border-border/70 p-2.5 transition hover:border-primary/40 hover:bg-primary/[0.03]"
                >
                  <span className="w-5 text-center text-sm font-black text-primary/60">
                    {index + 1}
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.thumbnail}
                    alt={product.name}
                    className="size-14 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold group-hover:text-primary">
                      {product.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {product.totalSales} sales · {formatCurrency(product.effectivePrice)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
            <Link href="/products?sort=best_selling" className="btn-outline mt-5 h-10 w-full">
              See best sellers
            </Link>
          </div>
        </Reveal>
      </section>

      {/* CREATORS */}
      <section className="border-y border-border/60 bg-card/50 py-16 sm:py-20">
        <div className="pixel-container">
          <Reveal>
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Meet the makers</p>
              <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Featured Creators</h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
                Independent sellers building useful, beautiful digital products.
              </p>
            </div>
          </Reveal>
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.creators.map((creator, index) => (
              <Reveal key={creator.id} delay={index * 0.06}>
                <Link
                  href={`/sellers/${creator.id}`}
                  className="group flex h-full flex-col items-center rounded-2xl border border-border/70 bg-background p-6 text-center transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_18px_40px_-24px_rgba(67,56,202,0.6)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={creator.image || `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(creator.name)}`}
                    alt={creator.name}
                    className="size-20 rounded-2xl object-cover"
                  />
                  <h3 className="mt-3 font-bold group-hover:text-primary">{creator.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {creator.bio || "Digital product creator on PixelMart"}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    <Store className="size-3.5" /> {creator.productCount} products
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE */}
      <section className="pixel-container py-16 sm:py-20">
        <Reveal>
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Built for trust</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Why Choose PixelMart</h2>
          </div>
        </Reveal>
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: ShieldCheck, title: "Secure Purchases", text: "Every payment is processed and verified by our backend with Stripe protection." },
            { icon: Download, title: "Instant Downloads", text: "Paid buyers unlock private download links immediately after verification." },
            { icon: Wallet, title: "Creator-Friendly Tools", text: "Sellers keep 90% of each sale with transparent earnings and sales reports." },
            { icon: BadgeCheck, title: "Transparent Listings", text: "Verified buyer reviews, real sales counts and detailed product previews." },
          ].map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={index * 0.06}>
                <div className="h-full rounded-2xl border border-border/70 bg-card p-6 transition hover:-translate-y-1 hover:border-primary/40">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 font-bold">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS + SELLER CTA */}
      <section className="pixel-container grid gap-8 pb-16 sm:pb-20 lg:grid-cols-2">
        <Reveal>
          <div className="h-full rounded-3xl border border-border/70 bg-card p-7">
            <h2 className="text-2xl font-black tracking-tight">How It Works</h2>
            <div className="mt-6 space-y-5">
              {[
                { step: "01", title: "Find your asset", text: "Search, filter and compare products, or let PixelMart AI recommend the best match." },
                { step: "02", title: "Checkout securely", text: "Add to cart and pay through Stripe. Your order is verified on our Express backend." },
                { step: "03", title: "Download instantly", text: "Access your purchases from your Buyer dashboard and download files privately." },
              ].map((item) => (
                <div key={item.step} className="flex gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-black text-primary">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="font-bold">{item.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl bg-primary p-7 text-primary-foreground">
            <div className="pointer-events-none absolute -right-12 -bottom-12 size-56 rounded-full bg-white/10 blur-2xl" />
            <div className="relative">
              <span className=" inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                <Users className="size-3.5" /> Join the creators
              </span>
              <h2 className="mt-4 text-3xl font-black tracking-tight">Turn your digital craft into income</h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-primary-foreground/80">
                Apply for a seller account, publish your templates, UI kits, code or
                graphics, and earn 90% on every successful sale.
              </p>
            </div>
            <div className="relative mt-7 flex flex-wrap gap-3">
              <Link href="/become-seller" className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-primary transition hover:bg-white/90">
                Become a Seller <ArrowRight className="size-4" />
              </Link>
              <Link href="/products" className="inline-flex h-11 items-center rounded-xl border border-white/30 px-5 text-sm font-semibold transition hover:bg-white/10">
                Browse Products
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* REVIEWS */}
      <section className="border-t border-border/60 bg-card/50 py-16 sm:py-20">
        <div className="pixel-container">
          <Reveal>
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Real feedback</p>
              <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Customer Reviews</h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
                Honest reviews from verified PixelMart buyers.
              </p>
            </div>
          </Reveal>
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.reviews.map((review, index) => (
              <Reveal key={review.id} delay={index * 0.06}>
                <div className="flex h-full flex-col rounded-2xl border border-border/70 bg-background p-5">
                  <RatingStars rating={review.rating} showValue />
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                    “{review.comment}”
                  </p>
                  <div className="mt-4 flex items-center gap-2.5 border-t border-border/60 pt-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={review.reviewerImage || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(review.reviewerName)}`}
                      alt={review.reviewerName}
                      className="size-9 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{review.reviewerName}</p>
                      <Link
                        href={`/products/${review.product.id}`}
                        className="block truncate text-xs text-primary hover:underline"
                      >
                        {review.product.name}
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
