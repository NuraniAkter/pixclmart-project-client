import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard-shell";

export default function BuyerDashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell role="Buyer">{children}</DashboardShell>;
}
