import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary">
        Error 404
      </p>
      <h1 className="mt-3 text-5xl font-black tracking-tight sm:text-7xl">
        4<span className="pixel-gradient-text">0</span>4
      </h1>
      <h2 className="mt-4 text-xl font-semibold">This page has been archived elsewhere</h2>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The page you are looking for doesn&apos;t exist or was moved. Let&apos;s get
        you back to exploring great digital products.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
        >
          Back to Home
        </Link>
        <Link
          href="/products"
          className="rounded-xl border px-5 py-2.5 text-sm font-medium hover:bg-muted"
        >
          Explore Products
        </Link>
      </div>
    </div>
  );
}
