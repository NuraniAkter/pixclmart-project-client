"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertCircle, Download, ExternalLink, Loader2, Receipt, Star } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { apiDownload, apiFetch } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { Order } from "@/lib/types";
import { EmptyState, PageHeading, StatusBadge, TableSkeleton } from "@/components/dashboard/ui";

export default function BuyerPurchasesPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Order[]>("/orders/my")
      .then((res) => setOrders(res.data))
      .catch((err: any) => setError(err.message || "Could not load purchases"));
  }, []);

  async function handleDownload(productId: string, name: string) {
    setDownloading(productId);
    try {
      await apiDownload(productId, name);
      toast.success("Download started — check your downloads folder");
    } catch (err: any) {
      toast.error(err.message || "Download failed");
    } finally {
      setDownloading(null);
    }
  }

  const paidOrders = (orders || []).filter((order) => order.paymentStatus === "paid");

  return (
    <div>
      <PageHeading
        title="My Purchases"
        subtitle="Every order you have placed on PixelMart. Paid orders unlock instant private downloads."
        action={
          <Link href="/products" className="btn-outline h-10">
            Explore More Products
          </Link>
        }
      />

      {error && (
        <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {!orders && !error ? (
        <TableSkeleton rows={5} />
      ) : orders && orders.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="You haven't purchased anything yet"
          text="Explore approved digital products and complete a secure Stripe checkout to see your purchases here."
          action={
            <Link href="/products" className="btn-primary">
              Browse Products
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          {(orders || []).map((order, index) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              className="pixel-card overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-muted/40 px-5 py-3.5">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="font-mono text-sm font-bold">{order.orderNumber}</span>
                  <span className="text-xs text-muted-foreground">
                    Placed {formatDateTime(order.createdAt)}
                  </span>
                  {order.transactionId && (
                    <span className="hidden text-[11px] text-muted-foreground sm:inline">
                      Txn: <span className="font-mono">{order.transactionId}</span>
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={order.paymentStatus} />
                  <span className="text-sm font-black text-primary">
                    {formatCurrency(order.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="divide-y divide-border/60">
                {order.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.thumbnail || "https://placehold.co/120x90?text=PM"}
                      alt={item.name}
                      className="h-20 w-full rounded-xl object-cover sm:size-20"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/products/${item.productId}`}
                        className="font-bold hover:text-primary"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        by {item.sellerName} · Qty {item.quantity}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-primary">
                          {formatCurrency(item.price)}
                        </span>
                        {item.downloadedAt ? (
                          <span className="text-emerald-600 dark:text-emerald-400">
                            Downloaded {formatDateTime(item.downloadedAt)}
                          </span>
                        ) : order.paymentStatus === "paid" ? (
                          <span className="text-muted-foreground">Not downloaded yet</span>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {order.paymentStatus === "paid" ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleDownload(item.productId, item.name)}
                            disabled={downloading === item.productId}
                            className="btn-primary h-10 px-4 text-xs"
                          >
                            {downloading === item.productId ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : (
                              <Download className="size-4" />
                            )}
                            {downloading === item.productId ? "Downloading..." : "Download"}
                          </button>
                          <Link
                            href={`/products/${item.productId}#reviews`}
                            className="btn-outline h-10 px-3.5 text-xs"
                          >
                            <Star className="size-3.5" /> Review
                          </Link>
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
                          <AlertCircle className="size-3.5" />
                          {order.paymentStatus === "failed"
                            ? "Payment failed"
                            : "Awaiting payment confirmation"}
                        </span>
                      )}
                      <Link
                        href={`/products/${item.productId}`}
                        className="inline-flex size-10 items-center justify-center rounded-xl border border-border/70 text-muted-foreground hover:bg-muted"
                        aria-label="View product"
                      >
                        <ExternalLink className="size-4" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {orders && orders.length > 0 && (
        <p className="mt-5 text-xs text-muted-foreground">
          You have {paidOrders.length} paid order{paidOrders.length === 1 ? "" : "s"} with
          instant download access.
        </p>
      )}
    </div>
  );
}
