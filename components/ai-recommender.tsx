"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { Recommendation } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { PixelLoader } from "@/components/pixel-loader";

const suggestions = [
  "Modern SaaS landing page template",
  "Dashboard UI kit for fintech",
  "React source code for booking app",
  "Minimal e-book cover and layout",
];

export function AiRecommender() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Recommendation[] | null>(null);
  const [source, setSource] = useState<string>("");
  const [error, setError] = useState("");

  async function runRecommendation(text: string) {
    const value = text.trim();
    if (value.length < 2) {
      toast.error("Please describe the product you are looking for");
      return;
    }
    setLoading(true);
    setError("");
    setResults(null);
    try {
      const res = await apiFetch<{ source: string; recommendations: Recommendation[] }>(
        "/ai/recommend",
        { method: "POST", body: { query: value, limit: 4 } }
      );
      setResults(res.data.recommendations);
      setSource(res.data.source);
      if (res.data.recommendations.length === 0) {
        setError("No matching products found. Try a different description.");
      }
    } catch (err: any) {
      setError(err.message || "AI recommendations are unavailable right now.");
      toast.error(err.message || "Could not fetch AI recommendations");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/[0.07] via-card to-amber-500/[0.07] p-6 sm:p-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
            <Sparkles className="size-3.5" /> AI Product Finder
          </span>
          <h3 className="mt-3 text-2xl font-extrabold tracking-tight">
            Tell our AI what you want to build
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Describe your project, stack or asset type and PixelMart AI will recommend
            relevant products from the marketplace.
          </p>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runRecommendation(query);
        }}
        className="mt-5 flex flex-col gap-2 sm:flex-row"
      >
        <div className="relative flex-1">
          <Wand2 className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-primary" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. dark dashboard UI kit with charts and Tailwind..."
            className="field-input pl-10"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary shrink-0">
          {loading ? "Thinking..." : "Get AI Recommendations"}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {suggestions.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setQuery(item);
              runRecommendation(item);
            }}
            className="rounded-full border border-border/70 bg-background/70 px-3 py-1 text-xs text-muted-foreground transition hover:border-primary hover:text-primary"
          >
            {item}
          </button>
        ))}
      </div>

      {loading && (
        <div className="mt-6 rounded-2xl bg-background/60">
          <PixelLoader label="PixelMart AI is analyzing the catalog for you..." />
        </div>
      )}

      {error && !loading && (
        <div className="mt-5 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {results && results.length > 0 && !loading && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6"
        >
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold">
              Recommended for you ({results.length})
            </p>
            <span className="text-[11px] font-medium text-muted-foreground">
              {source === "ai" ? "Powered by AI API" : "Smart marketplace matching"}
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {results.map((item, index) => (
              <div key={item.id} className="flex flex-col gap-2">
                <ProductCard product={item} index={index} />
                <p className="line-clamp-2 rounded-xl bg-background/70 px-3 py-2 text-xs text-muted-foreground">
                  <span className="font-semibold text-primary">Why: </span>
                  {item.reason}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
