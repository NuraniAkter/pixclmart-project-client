"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Rocket,
  Store,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { SellerApplication } from "@/lib/types";
import { useAuth } from "@/components/providers/auth-provider";
import { PageLoader } from "@/components/pixel-loader";

export default function BecomeSellerPage() {
  const { user, loading, refreshProfile } = useAuth();
  const [application, setApplication] = useState<SellerApplication | null>(null);
  const [appLoading, setAppLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    storeName: "",
    storeDescription: "",
    phone: "",
    website: "",
  });

  const loadApplication = useCallback(async () => {
    if (!user || user.role !== "Buyer") return;
    setAppLoading(true);
    try {
      const res = await apiFetch<SellerApplication | null>("/seller-applications/my");
      setApplication(res.data);
      if (res.data && res.data.status === "Rejected") {
        setForm({
          storeName: res.data.storeName || "",
          storeDescription: res.data.storeDescription || "",
          phone: res.data.phone || "",
          website: res.data.website || "",
        });
      }
    } catch {
      setApplication(null);
    } finally {
      setAppLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!loading) loadApplication();
  }, [loading, loadApplication]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.storeName.trim().length < 3) {
      toast.error("Store name must be at least 3 characters");
      return;
    }
    if (form.storeDescription.trim().length < 20) {
      toast.error("Store description must be at least 20 characters");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<SellerApplication>("/seller-applications", {
        method: "POST",
        body: form,
      });
      setApplication(res.data);
      toast.success(res.message || "Seller application submitted successfully");
      await refreshProfile();
    } catch (err: any) {
      toast.error(err.message || "Could not submit application");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <PageLoader label="Loading seller application..." />;

  return (
    <div>
      <section className="pixel-grid-bg border-b border-border/60">
        <div className="pixel-container py-14 sm:py-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary">
            <Rocket className="size-3.5" /> Sell on PixelMart
          </span>
          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            Become a <span className="pixel-gradient-text">Seller</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Share your digital products with buyers around the world. Apply for a
            seller account, get approved by our admin team, and start earning 90% on
            every sale.
          </p>
        </div>
      </section>

      <section className="pixel-container grid gap-8 py-12 lg:grid-cols-[1fr_0.85fr]">
        <div>
          {!user ? (
            <div className="pixel-card p-8 text-center sm:p-10">
              <Store className="mx-auto size-12 text-primary" />
              <h2 className="mt-4 text-2xl font-black">Login to apply</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                You need a PixelMart Buyer account to submit a seller application.
                Registration is free and takes less than a minute.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link href="/login?redirect=%2Fbecome-seller" className="btn-primary">
                  Login <ArrowRight className="size-4" />
                </Link>
                <Link href="/register?redirect=%2Fbecome-seller" className="btn-outline">
                  Create Buyer Account
                </Link>
              </div>
            </div>
          ) : user.role === "Seller" ? (
            <div className="pixel-card p-8">
              <CheckCircle2 className="size-12 text-emerald-500" />
              <h2 className="mt-4 text-2xl font-black">You are already a Seller!</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Your seller account is active. Head to your Seller Dashboard to add
                products, track sales and manage earnings.
              </p>
              <Link href="/dashboard/seller/products/add" className="btn-primary mt-5">
                Add a Product <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : user.role === "Admin" ? (
            <div className="pixel-card p-8">
              <BadgeCheck className="size-12 text-primary" />
              <h2 className="mt-4 text-2xl font-black">Admin Account</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Admins manage and review seller applications from the Admin Dashboard.
              </p>
              <Link href="/dashboard/admin/sellers" className="btn-primary mt-5">
                Review Seller Applications
              </Link>
            </div>
          ) : appLoading ? (
            <PageLoader label="Checking your application status..." />
          ) : application?.status === "Approved" ? (
            <div className="pixel-card p-8">
              <CheckCircle2 className="size-12 text-emerald-500" />
              <h2 className="mt-4 text-2xl font-black">Application Approved</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Your store <span className="font-semibold">{application.storeName}</span> has been approved.
                Your account role is now Seller. Reload or visit your dashboard to start selling.
              </p>
              <Link href="/dashboard/seller" className="btn-primary mt-5">
                Go to Seller Dashboard
              </Link>
            </div>
          ) : application?.status === "Pending" ? (
            <div className="pixel-card p-8">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-600">
                <Clock className="size-7" />
              </div>
              <h2 className="mt-4 text-2xl font-black">Application Pending</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Your application for <span className="font-semibold">{application.storeName}</span> was
                submitted on {formatDate(application.createdAt)}. Our admin team will
                review it shortly. You will gain Seller dashboard access once approved.
              </p>
              <div className="mt-5 rounded-xl bg-muted/60 p-4 text-sm">
                <p className="font-semibold">Store description</p>
                <p className="mt-1 text-muted-foreground">{application.storeDescription}</p>
              </div>
            </div>
          ) : (
            <div className="pixel-card p-6 sm:p-8">
              {application?.status === "Rejected" && (
                <div className="mb-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-destructive">
                    <XCircle className="size-4" /> Previous Application Rejected
                  </div>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {application.adminNote || "Your application did not meet our current requirements."}
                    {" "}You can update your details and re-apply below.
                  </p>
                </div>
              )}
              <h2 className="text-2xl font-black">Seller Application</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Tell us about your store. Applications are reviewed by an admin.
              </p>
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="field-label" htmlFor="storeName">Store Name</label>
                  <input
                    id="storeName"
                    value={form.storeName}
                    onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                    placeholder="e.g. Northstar Design Studio"
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="storeDescription">Store Description</label>
                  <textarea
                    id="storeDescription"
                    value={form.storeDescription}
                    onChange={(e) => setForm({ ...form, storeDescription: e.target.value })}
                    placeholder="Describe what you sell, your style and what buyers can expect (min 20 characters)..."
                    className="field-textarea min-h-32"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="field-label" htmlFor="phone">Phone (optional)</label>
                    <input
                      id="phone"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+1 555 000 0000"
                      className="field-input"
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="website">Portfolio / Website (optional)</label>
                    <input
                      id="website"
                      value={form.website}
                      onChange={(e) => setForm({ ...form, website: e.target.value })}
                      placeholder="https://yourportfolio.com"
                      className="field-input"
                    />
                  </div>
                </div>
                <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
                  {submitting ? "Submitting..." : application?.status === "Rejected" ? "Re-apply as Seller" : "Submit Application"}
                  <ArrowRight className="size-4" />
                </button>
              </form>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="pixel-card p-6">
            <h2 className="text-lg font-bold">Why sell on PixelMart?</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex gap-2.5">
                <Wallet className="mt-0.5 size-4 shrink-0 text-primary" />
                Keep <span className="font-semibold text-foreground">90%</span> of every completed sale — only 10% platform commission.
              </li>
              <li className="flex gap-2.5">
                <BadgeCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                Admin-reviewed listings build buyer trust in the marketplace.
              </li>
              <li className="flex gap-2.5">
                <Rocket className="mt-0.5 size-4 shrink-0 text-primary" />
                Sales, earnings, monthly charts and reviews in one Seller Dashboard.
              </li>
              <li className="flex gap-2.5">
                <Store className="mt-0.5 size-4 shrink-0 text-primary" />
                Every approved seller gets a public storefront profile.
              </li>
            </ul>
          </div>
          <div className="rounded-2xl bg-primary p-6 text-primary-foreground">
            <h3 className="font-bold">How approval works</h3>
            <ol className="mt-3 space-y-2 text-sm text-primary-foreground/85">
              <li>1. Submit your store details.</li>
              <li>2. An admin reviews your application.</li>
              <li>3. Once approved your role changes to Seller automatically.</li>
              <li>4. Add products for approval and start selling.</li>
            </ol>
          </div>
        </aside>
      </section>
    </div>
  );
}
