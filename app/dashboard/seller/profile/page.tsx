import { ProfileForm } from "@/components/dashboard/profile-form";
import { PageHeading } from "@/components/dashboard/ui";

export default function SellerProfilePage() {
  return (
    <div>
      <PageHeading
        title="Profile Settings"
        subtitle="Manage your seller identity, storefront bio and profile photo. Your bio and photo appear on your public seller page."
      />
      <ProfileForm />
    </div>
  );
}
