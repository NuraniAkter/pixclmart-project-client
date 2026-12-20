"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CheckCircle2, Download, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import type { Order } from "@/lib/types";
import { useAuth } from "@/components/providers/auth-provider";
import { useCart } from "@/components/providers/cart-provider";
import { PixelLoader } from "@/components/pixel-loader";

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const orderId = searchParams.get("orderId") || "";
  const { user, loading } = useAuth();
  const { clearCart } = useCart();
  const [status, setStatus] = useState<"loading" | "paid" | "unpaid" | "error">("loading");
  const [order, setOrder] = useState<Order | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setStatus("error");
      setMessage("Please login to verify and view this payment.");
      return;
    }
    if (!sessionId) {
      setStatus("error");
      setMessage("Missing payment session reference.");
      return;
    }
    let active = true;
    apiFetch<{ paid: boolean; order?: Order }>("/payment/verify", {
      method: "POST",
      body: { sessionId, orderId },
    })
      .then((res) => {
        if (!active) return;
        if (res.data.paid && res.data.order) {
          setOrder(res.data.order);
          setStatus("paid");
          clearCart();
        } else {
          setStatus("unpaid");
          setMessage(res.message || "Payment has not been completed yet.");
        }
      })
      .catch((err: any) => {
        if (!active) return;
        setStatus("error");
        setMessage(err.message || "Could not verify payment");
      });
    return () => {
      active = false;
    };
  }, [loading, user, sessionId, orderId, clearCart]);

  if (status === "loading") {
    return (
      <div className="pixel-container flex min-h-[60vh] items-center justify-center">
        <PixelLoader label="Verifying your payment with Stripe..." />
      </div>
    );
  }

  if (status !== "paid") {
    return (
      <div className="pixel-container flex min-h-[60vh] flex-col items-center justify-center text-center">
        <XCircle className="size-14 text-amber-500" />
        <h1 className="mt-4 text-2xl font-black">Payment not confirmed</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {message || "We could not verify this payment yet. If money was deducted, please contact support."}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/buyer/purchases" className="btn-primary">My Purchases</Link>
          <Link href="/contact" className="btn-outline">Contact Support</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pixel-container flex min-h-[60vh] items-center justify-center py-12">
      <div className="pixel-card w-full max-w-2xl p-8 text-center sm:p-10">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
          <CheckCircle2 className="size-9" />
        </div>
        <h1 className="mt-5 text-3xl font-black tracking-tight">Payment Successful!</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Thank you for your purchase. Your order has been verified and is ready to download.
        </p>

        {order && (
          <div className="mt-6 rounded-2xl border border-border/70 bg-muted/40 p-5 text-left text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
              <span className="font-bold">Order {order.orderNumber}</span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                Paid
              </span>
            </div>
            <div className="mt-3 space-y-2.5">
              {order.items.map((item) => (
                <div key={item.productId} className="flex items-center justify-between gap-3">
                  <span className="line-clamp-1 text-muted-foreground">{item.name}</span>
                  <span className="font-semibold">{formatCurrency(item.price)}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between border-t border-border/70 pt-3 font-black">
              <span>Total Paid</span>
              <span className="text-primary">{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/buyer/purchases" className="btn-primary">
            <Download className="size-4" /> Go to My Purchases
          </Link>
          <Link href="/products" className="btn-outline">Keep Exploring</Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center"><PixelLoader label="Verifying payment..." /></div>}>
      <SuccessContent />
    </Suspense>
  );
}
