import { getPublicSettings } from "@/lib/data";
import { ServicesManager } from "@/components/admin/ServicesManager";

export default async function AdminServicesPage() {
  const settings = await getPublicSettings();
  return (
    <ServicesManager
      currencySymbol={settings.currencySymbol}
      currencyCode={settings.currencyCode}
    />
  );
}
