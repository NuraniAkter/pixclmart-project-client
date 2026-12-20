import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard-shell";

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell role="Admin">{children}</DashboardShell>;
}
