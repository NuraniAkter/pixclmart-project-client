export const metadata = { title: "Terms & Conditions" };

const sections = [
  { title: "1. Acceptance of Terms", body: "By accessing PixelMart, creating an account, purchasing products or applying as a Seller, you agree to these Terms & Conditions." },
  { title: "2. Accounts & Roles", body: "New registrations receive the Buyer role by default. Users may apply to become a Seller and must wait for Admin approval. Admins may change roles, block or unblock accounts for policy violations. You are responsible for keeping your login credentials secure." },
  { title: "3. Buying Digital Products", body: "All products are digital downloads. Purchases grant you a non-exclusive license to use the product for its intended purpose. You may not resell, redistribute or share purchased files unless the product license explicitly permits it." },
  { title: "4. Seller Responsibilities", body: "Sellers must own or have rights to the content they upload and accurately describe their products. PixelMart reviews all submissions and may reject or archive products that violate guidelines, infringe copyright or mislead buyers. Sellers earn 90% of each successful sale; PixelMart retains a 10% platform commission." },
  { title: "5. Payments & Refunds", body: "Payments are processed by Stripe and verified by our backend. Orders are marked paid only after payment verification. Because digital products are delivered instantly, refunds are considered case-by-case for failed or duplicate charges." },
  { title: "6. Reviews & Content", body: "Only verified purchasers may review a product, and each buyer may submit one review per purchased product. Reviews must be honest and respectful. Admins may remove reviews that violate platform rules with a recorded moderation reason." },
  { title: "7. Prohibited Conduct", body: "You may not attempt to bypass role checks, manipulate prices or payment status, upload malicious files, scrape private download links or interfere with the marketplace infrastructure." },
  { title: "8. Contact", body: "Questions about these terms can be sent to hello@pixelmart.store." },
];

export default function TermsPage() {
  return (
    <div className="pixel-container max-w-4xl py-16 sm:py-20">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Legal</p>
      <h1 className="mt-2 text-4xl font-black tracking-tight">Terms &amp; Conditions</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: January 2026</p>
      <div className="mt-8 space-y-5">
        {sections.map((section) => (
          <section key={section.title} className="pixel-card p-6">
            <h2 className="text-lg font-bold">{section.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{section.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
