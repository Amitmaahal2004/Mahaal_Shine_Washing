import { getPublicSettings } from "@/lib/data";
import { CustomersManager } from "@/components/admin/CustomersManager";

export default async function AdminCustomersPage() {
  const settings = await getPublicSettings();
  return (
    <CustomersManager
      currencySymbol={settings.currencySymbol}
      currencyCode={settings.currencyCode}
    />
  );
}
