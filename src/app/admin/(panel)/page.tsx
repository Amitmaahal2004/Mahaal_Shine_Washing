import { getPublicSettings } from "@/lib/data";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export default async function AdminDashboardPage() {
  const settings = await getPublicSettings();
  return (
    <AdminDashboardClient
      currencySymbol={settings.currencySymbol}
      currencyCode={settings.currencyCode}
    />
  );
}
