import Link from "next/link";
import { ArrowRight, BadgeCheck, Download, Globe2, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div>
      <section className="pixel-grid-bg border-b border-border/60">
        <div className="pixel-container py-16 text-center sm:py-20">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary">
            <Sparkles className="size-3.5" /> About PixelMart
          </span>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">
            A marketplace where <span className="pixel-gradient-text">digital creators</span> and buyers meet.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            PixelMart was built to make buying and selling premium digital assets
            simple, transparent and secure. From website templates and UI kits to
            source code, e-books and illustrations, every listing is reviewed before
            it reaches the marketplace.
          </p>
        </div>
      </section>

      <section className="pixel-container grid gap-8 py-16 lg:grid-cols-3">
        {[
          { icon: ShieldCheck, title: "Trust & Security", text: "Payments are initiated and verified on our Express backend. Digital files are stored privately and only released to verified buyers." },
          { icon: HeartHandshake, title: "Creator First", text: "Sellers keep 90% of every sale, with transparent commission reporting, sales history and earnings dashboards." },
          { icon: Globe2, title: "Quality Marketplace", text: "Every product goes through admin approval. Verified buyer reviews keep quality high and expectations clear." },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="pixel-card p-7">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              <h2 className="mt-4 text-lg font-bold">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
            </div>
          );
        })}
      </section>

      <section className="border-y border-border/60 bg-card/50">
        <div className="pixel-container grid gap-8 py-16 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: BadgeCheck, label: "Verified Reviews", value: "Only real buyers can review products they purchased." },
            { icon: Download, label: "Instant Delivery", value: "Secure private downloads available right after payment." },
            { icon: Sparkles, label: "AI Discovery", value: "Describe your project and get relevant product suggestions." },
            { icon: ShieldCheck, label: "Role-Based Access", value: "Separate Buyer, Seller and Admin workspaces with protected routes." },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label}>
                <Icon className="size-6 text-primary" />
                <h3 className="mt-3 font-bold">{item.label}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{item.value}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="pixel-container py-16 text-center">
        <h2 className="text-3xl font-black tracking-tight">Ready to explore?</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Browse hand-picked digital products or start selling your own work.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/products" className="btn-primary">Explore Products <ArrowRight className="size-4" /></Link>
          <Link href="/become-seller" className="btn-outline">Become a Seller</Link>
        </div>
      </section>
    </div>
  );
}
