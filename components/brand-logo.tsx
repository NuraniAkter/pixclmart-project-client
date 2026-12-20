import Link from "next/link";

export function BrandLogo({
  href = "/",
  compact = false,
}: {
  href?: string;
  compact?: boolean;
}) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5">
      <span className="relative grid size-9 grid-cols-2 gap-0.5 rounded-xl bg-primary p-1.5 shadow-[0_8px_20px_-8px_oklch(0.47_0.23_277/0.9)] transition group-hover:rotate-3">
        <span className="rounded-[3px] bg-primary-foreground" />
        <span className="rounded-[3px] bg-amber-300" />
        <span className="rounded-[3px] bg-primary-foreground/50" />
        <span className="rounded-[3px] bg-primary-foreground" />
      </span>
      {!compact && (
        <span className="text-2xl font-black tracking-tight">
          Pixel<span className="text-primary">Mart</span>
        </span>
      )}
    </Link>
  );
}
