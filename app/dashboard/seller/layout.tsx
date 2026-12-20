import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard-shell";

export default function SellerDashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell role="Seller">{children}</DashboardShell>;
}
