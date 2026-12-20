import { ProfileForm } from "@/components/dashboard/profile-form";
import { PageHeading } from "@/components/dashboard/ui";

export default function BuyerProfilePage() {
  return (
    <div>
      <PageHeading
        title="Profile Settings"
        subtitle="Manage your personal details, profile photo and bio."
      />
      <ProfileForm />
    </div>
  );
}
