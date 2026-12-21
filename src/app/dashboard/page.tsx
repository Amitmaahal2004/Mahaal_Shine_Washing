import { getPublicSettings } from "@/lib/data";
import { CustomerDashboardClient } from "@/components/customer/CustomerDashboardClient";

export default async function CustomerDashboardPage() {
  const settings = await getPublicSettings();
  return (
    <CustomerDashboardClient
      currencySymbol={settings.currencySymbol}
      currencyCode={settings.currencyCode}
      mode="bookings"
    />
  );
}
