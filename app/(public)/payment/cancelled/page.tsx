"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Ban } from "lucide-react";
import { PixelLoader } from "@/components/pixel-loader";

function CancelledContent() {
  const orderId = useSearchParams().get("orderId");
  return (
    <div className="pixel-container flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-amber-400/15 text-amber-600">
        <Ban className="size-9" />
      </div>
      <h1 className="mt-5 text-3xl font-black tracking-tight">Payment Cancelled</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        You cancelled the checkout before completing payment. Your cart has been
        preserved so you can try again whenever you&apos;re ready.
      </p>
      {orderId && (
        <p className="mt-2 font-mono text-xs text-muted-foreground">Order ID: {orderId}</p>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/checkout" className="btn-primary">Return to Checkout</Link>
        <Link href="/cart" className="btn-secondary btn-outline">View Cart</Link>
        <Link href="/products" className="btn-outline">Explore Products</Link>
      </div>
    </div>
  );
}

export default function PaymentCancelledPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center"><PixelLoader /></div>}>
      <CancelledContent />
    </Suspense>
  );
}
