"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShoppingCart, Trash2 } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useCart } from "@/components/providers/cart-provider";
import { formatCurrency } from "@/lib/format";
import { PageLoader } from "@/components/pixel-loader";

export default function CartPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { items, hydrated, removeItem, subtotal, discount, total } = useCart();

  if (!hydrated || loading) return <PageLoader label="Loading your cart..." />;

  function goCheckout() {
    if (!user) {
      router.push("/login?redirect=%2Fcheckout");
      return;
    }
    router.push("/checkout");
  }

  return (
    <div className="pixel-container py-12 sm:py-16">
      <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Your Cart</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Review your digital products before checkout.
      </p>

      {items.length === 0 ? (
        <div className="pixel-card mt-8 flex flex-col items-center p-12 text-center">
          <ShoppingCart className="size-12 text-primary/60" />
          <h2 className="mt-4 text-xl font-bold">Your cart is empty</h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Explore our marketplace and add some great digital products to your cart.
          </p>
          <Link href="/products" className="btn-primary mt-5">
            Explore Products <ArrowRight className="size-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.productId} className="pixel-card flex gap-4 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumbnail}
                  alt={item.name}
                  className="size-24 rounded-xl object-cover sm:size-28"
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.productId}`}
                        className="line-clamp-2 font-bold hover:text-primary"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs text-muted-foreground">
                        by {item.sellerName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="rounded-lg p-2 text-muted-foreground transition hover:bg-rose-500/10 hover:text-rose-600"
                      aria-label="Remove item"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex items-baseline gap-2 pt-3">
                    <span className="text-lg font-extrabold text-primary">
                      {formatCurrency(item.price)}
                    </span>
                    {item.discountPrice && item.regularPrice > item.price && (
                      <span className="text-xs text-muted-foreground line-through">
                        {formatCurrency(item.regularPrice)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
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
              <button type="button" onClick={goCheckout} className="btn-primary mt-5 w-full">
                Proceed to Checkout <ArrowRight className="size-4" />
              </button>
              <Link href="/products" className="btn-outline mt-2 w-full">
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
