import { getPublicSettings } from "@/lib/data";
import { InvoicesManager } from "@/components/admin/InvoicesManager";

export default async function AdminInvoicesPage() {
  const settings = await getPublicSettings();
  return (
    <InvoicesManager
      currencySymbol={settings.currencySymbol}
      currencyCode={settings.currencyCode}
    />
  );
}
