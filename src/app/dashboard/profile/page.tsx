import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { AccountSettingsPanel } from "@/components/ui/AccountSettingsPanel";

export default async function CustomerProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const customer = await prisma.customer.findUnique({ where: { userId: user.id } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-fg-primary">My Profile &amp; Security</h1>
        <p className="text-sm text-fg-muted">Manage your personal info, saved vehicle notes, and password.</p>
      </div>
      <AccountSettingsPanel
        initialName={user.name}
        initialEmail={user.email}
        initialMobile={user.mobile ?? customer?.mobile ?? ""}
        initialAddress={customer?.address ?? ""}
        initialVehicleNotes={customer?.vehicleNotes ?? ""}
        showCustomerFields
      />
    </div>
  );
}
