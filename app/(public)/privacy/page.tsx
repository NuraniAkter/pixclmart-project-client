export const metadata = { title: "Privacy Policy" };

const sections = [
  { title: "1. Information We Collect", body: "When you create an account we collect your name, email address, profile photo URL and password (stored securely as a hash by Better Auth). If you apply to become a Seller, we collect your store name, description and optional contact details. Orders and payment confirmations are stored to provide downloads and receipts." },
  { title: "2. How We Use Your Information", body: "We use your information to authenticate your account, process orders, deliver purchased digital products, display reviews, manage seller payouts calculations, prevent fraud and improve the marketplace experience." },
  { title: "3. Payments", body: "Payments are processed by Stripe. PixelMart does not store full card numbers or sensitive payment credentials. We store only transaction identifiers, amounts and verification status needed for order support and auditing." },
  { title: "4. Cookies & Sessions", body: "Better Auth uses secure cookies to keep you signed in across page reloads. We do not use invasive third-party advertising trackers." },
  { title: "5. Data Sharing", body: "We do not sell your personal data. Limited information such as your display name and profile image is shown publicly on seller profiles, product listings and reviews." },
  { title: "6. Your Rights", body: "You may update your profile information from your dashboard at any time. Contact hello@pixelmart.store for data deletion or privacy requests." },
  { title: "7. Security", body: "Passwords are hashed, API routes are protected with role-based checks, and product files are stored privately and served only to verified purchasers." },
];

export default function PrivacyPage() {
  return (
    <div className="pixel-container max-w-4xl py-16 sm:py-20">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Legal</p>
      <h1 className="mt-2 text-4xl font-black tracking-tight">Privacy Policy</h1>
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
