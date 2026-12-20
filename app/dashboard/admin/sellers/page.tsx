"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Globe,
  Phone,
  RefreshCw,
  Store,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Meta, SellerApplication } from "@/lib/types";
import {
  EmptyState,
  Modal,
  PageHeading,
  StatusBadge,
  TableSkeleton,
} from "@/components/dashboard/ui";

const TABS = ["all", "Pending", "Approved", "Rejected"];

export default function AdminSellerApplicationsPage() {
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [apps, setApps] = useState<SellerApplication[] | null>(null);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [review, setReview] = useState<{
    app: SellerApplication;
    decision: "Approved" | "Rejected";
  } | null>(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "10");
    if (status !== "all") params.set("status", status);
    try {
      const res = await apiFetch<SellerApplication[]>(
        `/admin/seller-applications?${params.toString()}`
      );
      setApps(res.data);
      const m = res.meta as unknown as Meta | undefined;
      setMeta(m || { total: res.data.length, page, limit: 10, totalPages: 1 });
    } catch (err: any) {
      setError(err.message || "Could not load seller applications");
      setApps([]);
    } finally {
      setLoading(false);
    }
  }, [status, page]);

  useEffect(() => {
    load();
  }, [load]);

  function openReview(app: SellerApplication, decision: "Approved" | "Rejected") {
    setReview({ app, decision });
    setNote("");
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!review) return;
    if (review.decision === "Rejected" && note.trim().length < 3) {
      toast.error("Please provide a rejection reason (min 3 characters)");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<SellerApplication>(
        `/admin/seller-applications/${review.app.id}`,
        {
          method: "PATCH",
          body: { status: review.decision, adminNote: note.trim() },
        }
      );
      toast.success(
        res.message ||
          (review.decision === "Approved"
            ? "Application approved — the user is now a Seller"
            : "Application rejected")
      );
      setReview(null);
      await load();
    } catch (err: any) {
      toast.error(err.message || "Could not review application");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeading
        title="Seller Applications"
        subtitle="Review Buyer applications to open a store. Approving an application automatically changes the user's role to Seller."
        action={
          <button type="button" onClick={() => load()} className="btn-outline h-10">
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />

      <div className="mb-5 flex flex-wrap gap-1.5 rounded-2xl border border-border/70 bg-card p-1.5 sm:inline-flex">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setStatus(tab);
              setPage(1);
            }}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              status === tab
                ? "bg-primary text-primary-foreground shadow"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {tab === "all" ? "All Applications" : tab}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {!apps && !error ? (
        <TableSkeleton rows={5} />
      ) : apps && apps.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No seller applications here"
          text={
            status === "all"
              ? "When a Buyer applies to become a Seller, their application will appear here for review."
              : `There are no ${status.toLowerCase()} applications right now.`
          }
        />
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {(apps || []).map((app) => (
            <div key={app.id} className="pixel-card flex flex-col p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      app.userImage ||
                      `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(app.userName)}`
                    }
                    alt={app.userName}
                    className="size-12 rounded-2xl object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-bold">{app.userName}</p>
                    <p className="truncate text-xs text-muted-foreground">{app.userEmail}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Applied {formatDate(app.createdAt)}
                    </p>
                  </div>
                </div>
                <StatusBadge status={app.status} />
              </div>

              <div className="mt-4 rounded-2xl bg-muted/50 p-4">
                <p className="flex items-center gap-2 text-sm font-bold">
                  <Store className="size-4 text-primary" /> {app.storeName}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {app.storeDescription}
                </p>
                {(app.phone || app.website) && (
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
                    {app.phone && (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="size-3.5 text-primary" /> {app.phone}
                      </span>
                    )}
                    {app.website && (
                      <span className="inline-flex items-center gap-1.5">
                        <Globe className="size-3.5 text-primary" /> {app.website}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {app.adminNote && (
                <div
                  className={`mt-3 rounded-xl border px-3.5 py-2.5 text-xs ${
                    app.status === "Rejected"
                      ? "border-rose-500/30 bg-rose-500/5 text-rose-700 dark:text-rose-400"
                      : "border-border/70 bg-background text-muted-foreground"
                  }`}
                >
                  <span className="font-bold">Admin note: </span>
                  {app.adminNote}
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
                {app.status === "Pending" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => openReview(app, "Approved")}
                      className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="size-4" /> Approve &amp; Make Seller
                    </button>
                    <button
                      type="button"
                      onClick={() => openReview(app, "Rejected")}
                      className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-rose-500/30 px-4 text-sm font-semibold text-rose-600 transition hover:bg-rose-500/10"
                    >
                      <XCircle className="size-4" /> Reject
                    </button>
                  </>
                ) : (
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="size-3.5" />
                    Reviewed {app.reviewedAt ? formatDate(app.reviewedAt) : "by admin"} — no
                    further action needed.
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {apps && apps.length > 0 && meta.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={meta.page <= 1 || loading}
            className="btn-outline h-9 px-3 text-xs disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs font-semibold">
            Page {meta.page} of {meta.totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
            disabled={meta.page >= meta.totalPages || loading}
            className="btn-outline h-9 px-3 text-xs disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      <Modal
        open={Boolean(review)}
        title={
          review?.decision === "Approved" ? "Approve Seller Application" : "Reject Seller Application"
        }
        onClose={() => setReview(null)}
      >
        {review && (
          <form onSubmit={submitReview} className="space-y-4">
            <div className="rounded-2xl bg-muted/50 p-4 text-sm">
              <p className="font-bold">{review.app.storeName}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Applicant: {review.app.userName} ({review.app.userEmail})
              </p>
            </div>
            {review.decision === "Approved" ? (
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-800 dark:text-emerald-300">
                Approving this application will automatically upgrade the user from{" "}
                <span className="font-bold">Buyer</span> to{" "}
                <span className="font-bold">Seller</span>. They will immediately be able to
                access the Seller dashboard and submit products.
              </div>
            ) : (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-400">
                The applicant will see your rejection reason and can update their details to
                re-apply.
              </div>
            )}
            <div>
              <label className="field-label" htmlFor="admin-note">
                {review.decision === "Approved"
                  ? "Note to applicant (optional)"
                  : "Rejection Reason (required)"}
              </label>
              <textarea
                id="admin-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  review.decision === "Approved"
                    ? "Welcome to PixelMart! ..."
                    : "Explain why the application was rejected (min 3 characters)..."
                }
                className="field-textarea"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setReview(null)}
                className="btn-outline flex-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white transition disabled:opacity-60 ${
                  review.decision === "Approved"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                {submitting
                  ? "Processing..."
                  : review.decision === "Approved"
                    ? "Approve Application"
                    : "Reject Application"}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
