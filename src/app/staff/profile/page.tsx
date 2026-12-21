import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AccountSettingsPanel } from "@/components/ui/AccountSettingsPanel";

export default async function StaffProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-fg-primary">My Staff Profile</h1>
        <p className="text-sm text-fg-muted">Update your contact info or account password.</p>
      </div>
      <AccountSettingsPanel
        initialName={user.name}
        initialEmail={user.email}
        initialMobile={user.mobile ?? ""}
      />
    </div>
  );
}
