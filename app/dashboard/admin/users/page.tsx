"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Ban,
  CheckCircle2,
  Eye,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import type { AppUser, Meta, Role } from "@/lib/types";
import { useAuth } from "@/components/providers/auth-provider";
import {
  EmptyState,
  Modal,
  PageHeading,
  StatusBadge,
  TableSkeleton,
} from "@/components/dashboard/ui";
import { ConfirmDialog, type ConfirmTone } from "@/components/confirm-dialog";

const ROLES: Role[] = ["Admin", "Seller", "Buyer"];

type ConfirmAction =
  | { kind: "role"; target: AppUser; role: Role }
  | { kind: "status"; target: AppUser; nextStatus: "active" | "blocked" };

type DetailedUser = AppUser & {
  stats?: {
    totalOrders: number;
    totalSpent: number;
    totalReviews: number;
    totalProducts: number;
  };
};

export default function AdminUsersPage() {
  const { user: currentUser, refreshProfile } = useAuth();
  const [users, setUsers] = useState<AppUser[] | null>(null);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [detail, setDetail] = useState<DetailedUser | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "10");
    if (roleFilter !== "all") params.set("role", roleFilter);
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (search) params.set("search", search);
    try {
      const res = await apiFetch<AppUser[]>(`/admin/users?${params.toString()}`);
      setUsers(res.data);
      const m = res.meta as unknown as Meta | undefined;
      setMeta(m || { total: res.data.length, page, limit: 10, totalPages: 1 });
    } catch (err: any) {
      setError(err.message || "Could not load users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [page, roleFilter, statusFilter, search]);

  useEffect(() => {
    load();
  }, [load]);

  function changeRole(target: AppUser, role: Role) {
    if (role === target.role) return;
    setConfirmAction({ kind: "role", target, role });
  }

  function toggleBlock(target: AppUser) {
    const nextStatus = target.status === "blocked" ? "active" : "blocked";
    setConfirmAction({ kind: "status", target, nextStatus });
  }

  async function runConfirm() {
    if (!confirmAction) return;
    const action = confirmAction;
    setBusyId(action.target.id);
    try {
      if (action.kind === "role") {
        const res = await apiFetch<AppUser>(`/admin/users/${action.target.id}/role`, {
          method: "PATCH",
          body: { role: action.role },
        });
        toast.success(res.message || "Role updated");
        setConfirmAction(null);
        await load();
        if (action.target.id === currentUser?.id) await refreshProfile();
      } else {
        const res = await apiFetch<AppUser>(`/admin/users/${action.target.id}/status`, {
          method: "PATCH",
          body: { status: action.nextStatus },
        });
        toast.success(res.message || "Status updated");
        setConfirmAction(null);
        await load();
      }
    } catch (err: any) {
      toast.error(
        err.message ||
          (action.kind === "role" ? "Could not change role" : "Could not update status")
      );
    } finally {
      setBusyId(null);
    }
  }

  const confirmCopy = confirmAction
    ? confirmAction.kind === "role"
      ? {
          title: "Change user role?",
          description: `Change ${confirmAction.target.name}'s role from ${confirmAction.target.role} to ${confirmAction.role}? Role changes take effect immediately.`,
          confirmLabel: "Change Role",
          tone: "primary" as ConfirmTone,
        }
      : {
          title:
            confirmAction.nextStatus === "blocked" ? "Block this user?" : "Unblock this user?",
          description:
            confirmAction.nextStatus === "blocked"
              ? `Block ${confirmAction.target.name}? They will be logged out and unable to access authenticated features until you unblock them.`
              : `Unblock ${confirmAction.target.name} and restore their access to PixelMart?`,
          confirmLabel:
            confirmAction.nextStatus === "blocked" ? "Block User" : "Unblock User",
          tone: (confirmAction.nextStatus === "blocked" ? "danger" : "success") as ConfirmTone,
        }
    : null;

  async function openDetail(id: string) {
    setDetailLoading(true);
    try {
      const res = await apiFetch<DetailedUser>(`/admin/users/${id}`);
      setDetail(res.data);
    } catch (err: any) {
      toast.error(err.message || "Could not load user details");
    } finally {
      setDetailLoading(false);
    }
  }

  return (
    <div>
      <PageHeading
        title="User Management"
        subtitle="Review all PixelMart accounts. Change roles, block abusive accounts and protect the last active Admin."
        action={
          <button type="button" onClick={() => load()} className="btn-outline h-10">
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_170px_170px_auto]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(searchInput.trim());
            setPage(1);
          }}
          className="relative"
        >
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name or email..."
            className="field-input h-11 pl-10"
          />
        </form>
        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="field-input"
          aria-label="Filter by role"
        >
          <option value="all">All roles</option>
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="field-input"
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>
        <button
          type="button"
          onClick={() => {
            setSearch(searchInput.trim());
            setPage(1);
            load();
          }}
          className="btn-primary h-11"
        >
          Apply
        </button>
      </div>

      {error && (
        <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {!users && !error ? (
        <TableSkeleton rows={6} />
      ) : users && users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          text="Try adjusting your search keyword, role or status filters."
        />
      ) : (
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(users || []).map((account) => {
                const isSelf = account.id === currentUser?.id;
                const busy = busyId === account.id;
                return (
                  <tr key={account.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {account.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={account.image}
                            alt={account.name}
                            className="size-10 rounded-xl object-cover"
                          />
                        ) : (
                          <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
                            {(account.name || "U").slice(0, 1).toUpperCase()}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-sm font-semibold">
                            <span className="truncate">{account.name}</span>
                            {isSelf && (
                              <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold text-primary uppercase">
                                You
                              </span>
                            )}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {account.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <select
                        value={account.role}
                        disabled={busy || isSelf}
                        onChange={(e) => changeRole(account, e.target.value as Role)}
                        className="field-input h-9 w-32 text-xs"
                        aria-label={`Role for ${account.name}`}
                        title={isSelf ? "You cannot change your own role" : "Change role"}
                      >
                        {ROLES.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <StatusBadge status={account.status} />
                    </td>
                    <td className="whitespace-nowrap text-xs text-muted-foreground">
                      {formatDate(account.createdAt)}
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDetail(account.id)}
                          disabled={detailLoading}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border/70 px-2.5 text-xs font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                          title="View details"
                        >
                          <Eye className="size-3.5" /> Details
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleBlock(account)}
                          disabled={busy || isSelf}
                          className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                            account.status === "blocked"
                              ? "border-emerald-500/30 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400"
                              : "border-rose-500/30 text-rose-600 hover:bg-rose-500/10"
                          }`}
                          title={
                            isSelf
                              ? "You cannot block your own account"
                              : account.status === "blocked"
                                ? "Unblock user"
                                : "Block user"
                          }
                        >
                          {account.status === "blocked" ? (
                            <>
                              <CheckCircle2 className="size-3.5" /> Unblock
                            </>
                          ) : (
                            <>
                              <Ban className="size-3.5" /> Block
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {users && users.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            Showing {(meta.page - 1) * meta.limit + 1}–
            {Math.min(meta.page * meta.limit, meta.total)} of {meta.total} users
          </p>
          {meta.totalPages > 1 && (
            <div className="flex items-center gap-2">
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
        </div>
      )}

      <Modal
        open={Boolean(detail)}
        title="User Details"
        onClose={() => setDetail(null)}
      >
        {detail && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              {detail.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={detail.image}
                  alt={detail.name}
                  className="size-14 rounded-2xl object-cover"
                />
              ) : (
                <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-xl font-black text-primary">
                  {(detail.name || "U").slice(0, 1).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate font-bold">{detail.name}</p>
                <p className="truncate text-sm text-muted-foreground">{detail.email}</p>
                <div className="mt-1.5 flex gap-2">
                  <StatusBadge status={detail.role} />
                  <StatusBadge status={detail.status} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-muted/50 p-3">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  Paid Orders
                </p>
                <p className="mt-1 text-lg font-black">{detail.stats?.totalOrders ?? 0}</p>
              </div>
              <div className="rounded-xl bg-muted/50 p-3">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  Total Spent
                </p>
                <p className="mt-1 text-lg font-black">
                  {formatCurrency(detail.stats?.totalSpent ?? 0)}
                </p>
              </div>
              <div className="rounded-xl bg-muted/50 p-3">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  Reviews Written
                </p>
                <p className="mt-1 text-lg font-black">{detail.stats?.totalReviews ?? 0}</p>
              </div>
              <div className="rounded-xl bg-muted/50 p-3">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  Products Listed
                </p>
                <p className="mt-1 text-lg font-black">{detail.stats?.totalProducts ?? 0}</p>
              </div>
            </div>

            <dl className="space-y-2 rounded-xl border border-border/70 p-4 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">User ID</dt>
                <dd className="truncate font-mono text-xs">{detail.id}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Phone</dt>
                <dd>{detail.phone || "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Joined</dt>
                <dd>{formatDate(detail.createdAt)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Wishlist items</dt>
                <dd>{detail.wishlist?.length ?? 0}</dd>
              </div>
            </dl>
            {detail.bio && (
              <p className="rounded-xl bg-muted/40 p-3 text-sm text-muted-foreground">
                {detail.bio}
              </p>
            )}
            <div className="flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/[0.04] p-3 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 shrink-0 text-primary" />
              Role and block actions are verified server-side. The last active Admin is
              protected automatically.
            </div>
          </div>
        )}
      </Modal>

      {detailLoading && (
        <span className="fixed right-5 bottom-5 z-[80] inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-lg">
          <UserCog className="size-3.5" /> Loading details...
        </span>
      )}

      <ConfirmDialog
        open={Boolean(confirmAction && confirmCopy)}
        title={confirmCopy?.title || ""}
        description={confirmCopy?.description || ""}
        confirmLabel={confirmCopy?.confirmLabel}
        tone={confirmCopy?.tone || "danger"}
        loading={Boolean(confirmAction && busyId === confirmAction.target.id)}
        onConfirm={runConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
