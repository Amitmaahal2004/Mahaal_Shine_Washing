import { getPublicSettings } from "@/lib/data";
import { ReportsManager } from "@/components/admin/ReportsManager";

export default async function AdminReportsPage() {
  const settings = await getPublicSettings();
  return (
    <ReportsManager
      currencySymbol={settings.currencySymbol}
      currencyCode={settings.currencyCode}
    />
  );
}
