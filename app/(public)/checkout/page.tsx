"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CreditCard, Lock, ShieldCheck, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useAuth } from "@/components/providers/auth-provider";
import { useCart, type CartItem } from "@/components/providers/cart-provider";
import { PageLoader, PixelLoader } from "@/components/pixel-loader";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const buyId = searchParams.get("buy");
  const { user, loading } = useAuth();
  const { items: cartItems, hydrated, clearCart } = useCart();
  const [buyItem, setBuyItem] = useState<CartItem | null>(null);
  const [buyLoading, setBuyLoading] = useState(Boolean(buyId));
  const [buyError, setBuyError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  useEffect(() => {
    if (loading) return;
    if (!user) {
      const target = `/checkout${buyId ? `?buy=${buyId}` : ""}`;
      router.replace(`/login?redirect=${encodeURIComponent(target)}`);
    }
  }, [loading, user, router, buyId]);

  useEffect(() => {
    if (!buyId) {
      setBuyLoading(false);
      return;
    }
    let active = true;
    setBuyLoading(true);
    apiFetch<Product>(`/products/${buyId}`)
      .then((res) => {
        if (!active) return;
        const p = res.data;
        setBuyItem({
          productId: p.id,
          name: p.name,
          thumbnail: p.thumbnail,
          sellerId: p.sellerId,
          sellerName: p.sellerName,
          regularPrice: p.regularPrice,
          discountPrice: p.discountPrice ?? null,
          price: p.effectivePrice ?? p.regularPrice,
        });
      })
      .catch((err: any) => {
        if (active) setBuyError(err.message || "Product unavailable");
      })
      .finally(() => {
        if (active) setBuyLoading(false);
      });
    return () => {
      active = false;
    };
  }, [buyId]);

  useEffect(() => {
    if (!loading && user && user.role !== "Buyer") {
      toast.error("Only Buyer accounts can purchase products");
    }
  }, [loading, user]);

  if (loading || !hydrated) return <PageLoader label="Preparing checkout..." />;
  if (!user) return <PageLoader label="Redirecting to login..." />;

  if (user.role !== "Buyer") {
    return (
      <div className="pixel-container flex min-h-[55vh] flex-col items-center justify-center text-center">
        <ShoppingBag className="size-12 text-primary/60" />
        <h1 className="mt-4 text-2xl font-bold">Buyer Account Required</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Only accounts with the Buyer role can purchase products. Your current role
          is {user.role}.
        </p>
        <Link href="/dashboard" className="btn-primary mt-5">Go to Dashboard</Link>
      </div>
    );
  }

  const lineItems: CartItem[] = buyId
    ? buyItem
      ? [buyItem]
      : []
    : cartItems;

  const subtotal =
    Math.round(lineItems.reduce((sum, item) => sum + item.regularPrice, 0) * 100) / 100;
  const total = Math.round(lineItems.reduce((sum, item) => sum + item.price, 0) * 100) / 100;
  const discount = Math.round(Math.max(0, subtotal - total) * 100) / 100;

  async function startPayment() {
    const productIds = lineItems.map((item) => item.productId);
    if (!productIds.length) return;
    setProcessing(true);
    setPaymentError("");
    try {
      const res = await apiFetch<{ checkoutUrl: string; orderId: string }>(
        "/payment/checkout",
        { method: "POST", body: { productIds } }
      );
      if (!buyId) clearCart();
      window.location.href = res.data.checkoutUrl;
    } catch (err: any) {
      const message = err.message || "Could not start payment";
      setPaymentError(message);
      toast.error(message);
      setProcessing(false);
    }
  }

  if (buyLoading) {
    return (
      <div className="pixel-container flex min-h-[50vh] items-center justify-center">
        <PixelLoader label="Loading product..." />
      </div>
    );
  }

  if (buyError) {
    return (
      <div className="pixel-container flex min-h-[50vh] flex-col items-center justify-center text-center">
        <h1 className="text-2xl font-bold">Product not available</h1>
        <p className="mt-2 text-sm text-muted-foreground">{buyError}</p>
        <Link href="/products" className="btn-primary mt-5">Explore Products</Link>
      </div>
    );
  }

  if (lineItems.length === 0) {
    return (
      <div className="pixel-container flex min-h-[55vh] flex-col items-center justify-center text-center">
        <ShoppingBag className="size-12 text-primary/60" />
        <h1 className="mt-4 text-2xl font-bold">Nothing to checkout</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Add a product to your cart or use Buy Now on a product page.
        </p>
        <Link href="/products" className="btn-primary mt-5">Explore Products</Link>
      </div>
    );
  }

  return (
    <div className="pixel-container py-12 sm:py-16">
      <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Checkout</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Review your order summary and complete payment securely with Stripe.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="pixel-card p-6">
          <h2 className="text-lg font-bold">Order Items</h2>
          <div className="mt-4 space-y-4">
            {lineItems.map((item) => (
              <div key={item.productId} className="flex items-center gap-3 border-b border-border/70 pb-4 last:border-0 last:pb-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumbnail}
                  alt={item.name}
                  className="size-16 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{item.name}</p>
                  <p className="text-xs text-muted-foreground">by {item.sellerName}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary">{formatCurrency(item.price)}</p>
                  {item.discountPrice && item.regularPrice > item.price && (
                    <p className="text-xs text-muted-foreground line-through">
                      {formatCurrency(item.regularPrice)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl bg-muted/50 p-4 text-sm">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
              <p className="text-muted-foreground">
                Payment is initiated and verified by the PixelMart Express backend.
                Digital files become available for private download immediately after
                Stripe confirms your payment.
              </p>
            </div>
          </div>
        </div>

        <aside>
          <div className="pixel-card sticky top-24 p-6">
            <h2 className="text-lg font-bold">Order Summary</h2>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Applicable Discount</span>
                <span className="text-emerald-600">-{formatCurrency(discount)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-black">
                <span>Final Amount</span>
                <span className="text-primary">{formatCurrency(total)}</span>
              </div>
            </div>
            {paymentError && (
              <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-xs text-destructive">
                {paymentError}
              </div>
            )}
            <button
              type="button"
              onClick={startPayment}
              disabled={processing}
              className="btn-primary mt-5 w-full"
            >
              {processing ? "Redirecting to Stripe..." : <>Pay {formatCurrency(total)} with Stripe <CreditCard className="size-4" /></>}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <Lock className="size-3" /> Secure encrypted checkout via Stripe
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center"><PixelLoader label="Loading checkout..." /></div>}>
      <CheckoutContent />
    </Suspense>
  );
}
