"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { XCircle } from "lucide-react";
import { PixelLoader } from "@/components/pixel-loader";

function FailedContent() {
  const orderId = useSearchParams().get("orderId");
  return (
    <div className="pixel-container flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <XCircle className="size-9" />
      </div>
      <h1 className="mt-5 text-3xl font-black tracking-tight">Payment Failed</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Your payment could not be completed. No money was captured for this attempt.
        You can try again or choose another product.
      </p>
      {orderId && (
        <p className="mt-2 font-mono text-xs text-muted-foreground">Order ID: {orderId}</p>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/checkout" className="btn-primary">Try Payment Again</Link>
        <Link href="/cart" className="btn-outline">Back to Cart</Link>
        <Link href="/contact" className="btn-outline">Contact Support</Link>
      </div>
    </div>
  );
}

export default function PaymentFailedPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center"><PixelLoader /></div>}>
      <FailedContent />
    </Suspense>
  );
}
