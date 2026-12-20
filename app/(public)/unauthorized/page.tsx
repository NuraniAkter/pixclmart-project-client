import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="pixel-container flex min-h-[65vh] flex-col items-center justify-center text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <ShieldAlert className="size-8" />
      </div>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.3em] text-destructive">
        Error 403
      </p>
      <h1 className="mt-2 text-3xl font-black tracking-tight">Unauthorized Access</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        You don&apos;t have permission to view this page. Your account role may not
        allow access to this dashboard or resource.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">Back to Home</Link>
        <Link href="/dashboard" className="btn-outline">Go to My Dashboard</Link>
      </div>
    </div>
  );
}
