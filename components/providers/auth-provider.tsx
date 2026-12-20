"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { authClient } from "@/app/lib/auth-client";
import { useRouter } from "next/navigation";
import { apiFetch, clearTokenCache } from "@/lib/api";
import type { AppUser } from "@/lib/types";

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  blocked: boolean;
  isAuthenticated: boolean;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(false);

  const sessionUserId = session?.user?.id;

  const fetchProfile = useCallback(async () => {
    if (!sessionUserId) {
      setProfile(null);
      setBlocked(false);
      setLoadedFor(null);
      return;
    }
    try {
      const res = await apiFetch<AppUser>("/users/me");
      setProfile(res.data);
      setBlocked(false);
    } catch (error: any) {
      if (error?.status === 403 && /blocked/i.test(error?.message || "")) {
        setBlocked(true);
        setProfile(null);
      }
    } finally {
      setLoadedFor(sessionUserId);
    }
  }, [sessionUserId]);

  useEffect(() => {
    if (isPending) return;
    if (!sessionUserId) {
      setProfile(null);
      setBlocked(false);
      setLoadedFor(null);
      return;
    }
    if (loadedFor === sessionUserId) return;
    fetchProfile();
  }, [isPending, sessionUserId, loadedFor, fetchProfile]);

  const refreshProfile = useCallback(async () => {
    setLoadedFor(null);
    await refetch();
  }, [refetch]);

  const logout = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      clearTokenCache();
      setProfile(null);
      setBlocked(false);
      router.replace("/");
      router.refresh();
    }
  }, [router]);

  const sessionUser = session?.user as
    | {
        id: string;
        name: string;
        email: string;
        image?: string | null;
        role?: AppUser["role"];
        status?: AppUser["status"];
      }
    | undefined;

  const user: AppUser | null = useMemo(() => {
    if (!sessionUser) return null;
    if (profile && profile.id === sessionUser.id) return profile;
    return {
      id: sessionUser.id,
      name: sessionUser.name || "PixelMart User",
      email: sessionUser.email || "",
      image: sessionUser.image || null,
      role: sessionUser.role || "Buyer",
      status: sessionUser.status || "active",
    };
  }, [sessionUser, profile]);

  const loading =
    isPending ||
    Boolean(sessionUser && !blocked && loadedFor !== sessionUser.id);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      blocked,
      isAuthenticated: Boolean(sessionUser),
      refreshProfile,
      logout,
    }),
    [user, loading, blocked, sessionUser, refreshProfile, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
